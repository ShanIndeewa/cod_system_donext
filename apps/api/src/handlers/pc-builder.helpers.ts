import { productComponentSpecs, products } from "core/database/schema";
import { and, eq, inArray } from "drizzle-orm";

export interface CompatibilityIssue {
    severity: "error" | "warning" | "info";
    component: string;
    message: string;
}

/**
 * Check compatibility between components
 */
export async function checkBuildCompatibility(
    db: any,
    buildComponents: {
        processorId?: string | null;
        motherboardId?: string | null;
        memoryId?: string | null;
        memoryQuantity?: number | null;
        graphicCardId?: string | null;
        ssdNvmeId?: string | null;
        hardDiskId?: string | null;
        powerSupplyId?: string | null;
        coolerId?: string | null;
        pcCaseId?: string | null;
        fanIds?: string[] | null;
        extraSsdNvmeIds?: string[] | null;
        extraHardDiskIds?: string[] | null;
    }
): Promise<{
    isCompatible: boolean;
    issues: CompatibilityIssue[];
    estimatedWattage: number;
}> {
    const issues: CompatibilityIssue[] = [];
    let estimatedWattage = 0;

    const componentIds = [
        buildComponents.processorId,
        buildComponents.motherboardId,
        buildComponents.memoryId,
        buildComponents.graphicCardId,
        buildComponents.ssdNvmeId,
        buildComponents.hardDiskId,
        buildComponents.powerSupplyId,
        buildComponents.coolerId,
        buildComponents.pcCaseId,
        ...(buildComponents.fanIds || []),
        ...(buildComponents.extraSsdNvmeIds || []),
        ...(buildComponents.extraHardDiskIds || [])
    ].filter(Boolean) as string[];

    if (componentIds.length === 0) {
        return { isCompatible: true, issues: [], estimatedWattage: 0 };
    }

    const specs = await db
        .select()
        .from(productComponentSpecs)
        .where(inArray(productComponentSpecs.productId, componentIds));

    const specMap = new Map(specs.map((s: any) => [s.productId, s]));

    const processorSpec = buildComponents.processorId
        ? specMap.get(buildComponents.processorId)
        : null;
    const motherboardSpec = buildComponents.motherboardId
        ? specMap.get(buildComponents.motherboardId)
        : null;
    const memorySpec = buildComponents.memoryId
        ? specMap.get(buildComponents.memoryId)
        : null;
    const graphicCardSpec = buildComponents.graphicCardId
        ? specMap.get(buildComponents.graphicCardId)
        : null;
    const powerSupplySpec = buildComponents.powerSupplyId
        ? specMap.get(buildComponents.powerSupplyId)
        : null;
    const coolerSpec = buildComponents.coolerId
        ? specMap.get(buildComponents.coolerId)
        : null;
    const caseSpec = buildComponents.pcCaseId
        ? specMap.get(buildComponents.pcCaseId)
        : null;

    // 1. Socket compatibility (Processor vs Motherboard)
    if (processorSpec && motherboardSpec) {
        if ((processorSpec as any).socketType !== (motherboardSpec as any).socketType) {
            issues.push({
                severity: "error",
                component: "Processor/Motherboard",
                message: `Socket mismatch: Processor (${(processorSpec as any).socketType}) is not compatible with Motherboard (${(motherboardSpec as any).socketType})`
            });
        }
    }

    // 2. Memory type compatibility
    if (memorySpec && motherboardSpec) {
        if ((memorySpec as any).memoryType !== (motherboardSpec as any).memoryType) {
            issues.push({
                severity: "error",
                component: "Memory/Motherboard",
                message: `Memory type mismatch: RAM (${(memorySpec as any).memoryType}) is not compatible with Motherboard (${(motherboardSpec as any).memoryType})`
            });
        }

        const memoryQuantity = buildComponents.memoryQuantity || 1;
        const totalMemory = ((memorySpec as any).memoryCapacity || 0) * memoryQuantity;
        if ((motherboardSpec as any).maxMemory && totalMemory > (motherboardSpec as any).maxMemory) {
            issues.push({
                severity: "error",
                component: "Memory/Motherboard",
                message: `Memory capacity exceeded: ${totalMemory}GB exceeds motherboard maximum of ${(motherboardSpec as any).maxMemory}GB`
            });
        }

        if (
            (motherboardSpec as any).memorySlots &&
            memoryQuantity > (motherboardSpec as any).memorySlots
        ) {
            issues.push({
                severity: "error",
                component: "Memory/Motherboard",
                message: `Too many memory sticks: ${memoryQuantity} exceeds available slots (${(motherboardSpec as any).memorySlots})`
            });
        }
    }

    // 3. Cooler compatibility
    if (coolerSpec && processorSpec) {
        if (
            (coolerSpec as any).compatibleSockets &&
            (coolerSpec as any).compatibleSockets.length > 0 &&
            (processorSpec as any).socketType
        ) {
            if (!(coolerSpec as any).compatibleSockets.includes((processorSpec as any).socketType)) {
                issues.push({
                    severity: "error",
                    component: "Cooler/Processor",
                    message: `Cooler is not compatible with processor socket (${(processorSpec as any).socketType})`
                });
            }
        }

        if ((coolerSpec as any).maxTdp && (processorSpec as any).tdp) {
            if ((processorSpec as any).tdp > (coolerSpec as any).maxTdp) {
                issues.push({
                    severity: "warning",
                    component: "Cooler/Processor",
                    message: `Cooler may not adequately cool processor (CPU TDP: ${(processorSpec as any).tdp}W, Cooler max: ${(coolerSpec as any).maxTdp}W)`
                });
            }
        }
    }

    // 4. Case compatibility checks
    if (caseSpec) {
        if (graphicCardSpec && (caseSpec as any).maxGpuLength && (graphicCardSpec as any).length) {
            if ((graphicCardSpec as any).length > (caseSpec as any).maxGpuLength) {
                issues.push({
                    severity: "error",
                    component: "Graphics Card/Case",
                    message: `Graphics card (${(graphicCardSpec as any).length}mm) is too long for case (max ${(caseSpec as any).maxGpuLength}mm)`
                });
            }
        }

        if (
            coolerSpec &&
            (coolerSpec as any).coolerType === "air" &&
            (caseSpec as any).maxCoolerHeight &&
            (coolerSpec as any).height
        ) {
            if ((coolerSpec as any).height > (caseSpec as any).maxCoolerHeight) {
                issues.push({
                    severity: "error",
                    component: "Cooler/Case",
                    message: `Cooler (${(coolerSpec as any).height}mm) is too tall for case (max ${(caseSpec as any).maxCoolerHeight}mm)`
                });
            }
        }
    }

    // 5. Power supply wattage
    if ((processorSpec as any)?.tdp) estimatedWattage += (processorSpec as any).tdp;

    if ((graphicCardSpec as any)?.recommendedPsu) {
        estimatedWattage = Math.max(estimatedWattage, (graphicCardSpec as any).recommendedPsu);
    } else if ((graphicCardSpec as any)?.vram) {
        estimatedWattage += (graphicCardSpec as any).vram * 20;
    }

    estimatedWattage += 100; // Overhead for other components

    if ((powerSupplySpec as any)?.wattage) {
        const recommendedWattage = estimatedWattage * 1.2;
        if ((powerSupplySpec as any).wattage < estimatedWattage) {
            issues.push({
                severity: "error",
                component: "Power Supply",
                message: `Power supply (${(powerSupplySpec as any).wattage}W) is insufficient for this build (estimated ${Math.round(estimatedWattage)}W needed)`
            });
        } else if ((powerSupplySpec as any).wattage < recommendedWattage) {
            issues.push({
                severity: "warning",
                component: "Power Supply",
                message: `Power supply (${(powerSupplySpec as any).wattage}W) has minimal headroom. Recommended: ${Math.round(recommendedWattage)}W+`
            });
        }
    }

    // 6. Storage checks
    if (motherboardSpec) {
        const m2Drives = [
            buildComponents.ssdNvmeId,
            ...(buildComponents.extraSsdNvmeIds || [])
        ].filter(Boolean);

        const m2Specs = m2Drives
            .map((id) => specMap.get(id as string))
            .filter((s: any) => s?.storageInterface?.toLowerCase().includes("m.2"));

        if ((motherboardSpec as any).m2Slots && m2Specs.length > (motherboardSpec as any).m2Slots) {
            issues.push({
                severity: "error",
                component: "Storage/Motherboard",
                message: `Too many M.2 drives (${m2Specs.length}) for available slots (${(motherboardSpec as any).m2Slots})`
            });
        }

        const sataDrives = [
            buildComponents.hardDiskId,
            ...(buildComponents.extraHardDiskIds || [])
        ].filter(Boolean);

        const sataSpecs = sataDrives
            .map((id) => specMap.get(id as string))
            .filter((s: any) => s?.storageInterface?.toLowerCase().includes("sata"));

        if ((motherboardSpec as any).sataSlots && sataSpecs.length > (motherboardSpec as any).sataSlots) {
            issues.push({
                severity: "warning",
                component: "Storage/Motherboard",
                message: `Many SATA drives (${sataSpecs.length}) may exceed available SATA ports (${(motherboardSpec as any).sataSlots})`
            });
        }
    }

    const isCompatible = !issues.some((issue) => issue.severity === "error");

    return {
        isCompatible,
        issues,
        estimatedWattage: Math.round(estimatedWattage)
    };
}

/**
 * Calculate total price for a build
 */
export async function calculateBuildPrice(
    db: any,
    buildComponents: {
        processorId?: string | null;
        motherboardId?: string | null;
        memoryId?: string | null;
        memoryQuantity?: number | null;
        graphicCardId?: string | null;
        ssdNvmeId?: string | null;
        hardDiskId?: string | null;
        powerSupplyId?: string | null;
        coolerId?: string | null;
        pcCaseId?: string | null;
        fanIds?: string[] | null;
        extraSsdNvmeIds?: string[] | null;
        extraHardDiskIds?: string[] | null;
        monitorIds?: string[] | null;
        softwareIds?: string[] | null;
        keyboardId?: string | null;
        mouseId?: string | null;
        mousePadId?: string | null;
        headsetId?: string | null;
        speakerId?: string | null;
        upsId?: string | null;
        tableId?: string | null;
        chairId?: string | null;
        thermalPasteId?: string | null;
        cableIds?: string[] | null;
    }
): Promise<number> {
    const componentIds = [
        buildComponents.processorId,
        buildComponents.motherboardId,
        buildComponents.memoryId,
        buildComponents.graphicCardId,
        buildComponents.ssdNvmeId,
        buildComponents.hardDiskId,
        buildComponents.powerSupplyId,
        buildComponents.coolerId,
        buildComponents.pcCaseId,
        buildComponents.keyboardId,
        buildComponents.mouseId,
        buildComponents.mousePadId,
        buildComponents.headsetId,
        buildComponents.speakerId,
        buildComponents.upsId,
        buildComponents.tableId,
        buildComponents.chairId,
        buildComponents.thermalPasteId,
        ...(buildComponents.fanIds || []),
        ...(buildComponents.extraSsdNvmeIds || []),
        ...(buildComponents.extraHardDiskIds || []),
        ...(buildComponents.monitorIds || []),
        ...(buildComponents.softwareIds || []),
        ...(buildComponents.cableIds || [])
    ].filter(Boolean) as string[];

    if (componentIds.length === 0) return 0;

    const productPrices = await db
        .select({ id: products.id, price: products.price })
        .from(products)
        .where(inArray(products.id, componentIds));

    let totalPrice = 0;

    productPrices.forEach((product: any) => {
        const price = parseFloat(product.price);

        if (product.id === buildComponents.memoryId) {
            totalPrice += price * (buildComponents.memoryQuantity || 1);
        } else {
            let quantity = 1;

            if (buildComponents.fanIds?.includes(product.id)) {
                quantity = buildComponents.fanIds.filter((id) => id === product.id).length;
            } else if (buildComponents.extraSsdNvmeIds?.includes(product.id)) {
                quantity = buildComponents.extraSsdNvmeIds.filter((id) => id === product.id).length;
            } else if (buildComponents.extraHardDiskIds?.includes(product.id)) {
                quantity = buildComponents.extraHardDiskIds.filter((id) => id === product.id).length;
            } else if (buildComponents.monitorIds?.includes(product.id)) {
                quantity = buildComponents.monitorIds.filter((id) => id === product.id).length;
            } else if (buildComponents.softwareIds?.includes(product.id)) {
                quantity = buildComponents.softwareIds.filter((id) => id === product.id).length;
            } else if (buildComponents.cableIds?.includes(product.id)) {
                quantity = buildComponents.cableIds.filter((id) => id === product.id).length;
            }

            totalPrice += price * quantity;
        }
    });

    return totalPrice;
}

/**
 * Get compatible components for a build
 */
export async function getCompatibleProductComponents(
    db: any,
    componentType: string,
    currentComponents?: {
        processorId?: string;
        motherboardId?: string;
        memoryId?: string;
        graphicCardId?: string;
        pcCaseId?: string;
        powerSupplyId?: string;
    }
) {
    const results = await db
        .select({
            product: products,
            specs: productComponentSpecs
        })
        .from(productComponentSpecs)
        .innerJoin(products, eq(products.id, productComponentSpecs.productId))
        .where(
            and(
                eq(productComponentSpecs.componentType, componentType as any),
                eq(products.isActive, true)
            )
        );

    if (!currentComponents) {
        return results.map((r: any) => ({ ...r.product, specs: r.specs }));
    }

    const compatibleResults = [];

    for (const result of results) {
        const testBuild = {
            ...currentComponents,
            [`${componentType}Id`]: (result as any).product.id
        };

        const { issues } = await checkBuildCompatibility(db, testBuild);
        const hasErrors = issues.some((issue) => issue.severity === "error");

        if (!hasErrors) {
            compatibleResults.push({
                ...(result as any).product,
                specs: (result as any).specs,
                compatibilityWarnings: issues.filter((i) => i.severity === "warning")
            });
        }
    }

    return compatibleResults;
}
