import { z } from "zod";

// Component type validation
export const componentTypeSchema = z.enum([
    "processor",
    "motherboard",
    "memory",
    "graphic_card",
    "ssd_nvme",
    "hard_disk",
    "power_supply",
    "cooler",
    "pc_case",
    "fan",
    "monitor",
    "software",
    "keyboard",
    "mouse",
    "mouse_pad",
    "headset",
    "speaker",
    "ups",
    "table",
    "chair",
    "thermal_paste",
    "cable"
]);

export const socketTypeSchema = z.enum([
    "lga1700",
    "lga1200",
    "lga1151",
    "am5",
    "am4",
    "strx4",
    "other"
]);

export const memoryTypeSchema = z.enum(["ddr5", "ddr4", "ddr3", "other"]);

export const formFactorSchema = z.enum([
    "atx",
    "micro_atx",
    "mini_itx",
    "e_atx",
    "other"
]);

export const coolerTypeSchema = z.enum(["air", "aio_liquid", "custom_liquid"]);

// Component Specs schemas
export const createComponentSpecsSchema = z.object({
    productId: z.string(),
    componentType: componentTypeSchema,
    socketType: socketTypeSchema.optional(),
    cores: z.number().int().positive().optional(),
    threads: z.number().int().positive().optional(),
    baseClock: z.string().optional(),
    boostClock: z.string().optional(),
    tdp: z.number().int().positive().optional(),
    integratedGraphics: z.boolean().optional(),
    chipset: z.string().max(100).optional(),
    formFactor: formFactorSchema.optional(),
    memoryType: memoryTypeSchema.optional(),
    maxMemory: z.number().int().positive().optional(),
    memorySlots: z.number().int().positive().optional(),
    pciSlots: z.number().int().optional(),
    m2Slots: z.number().int().optional(),
    sataSlots: z.number().int().optional(),
    memoryCapacity: z.number().int().positive().optional(),
    memorySpeed: z.number().int().positive().optional(),
    memoryLatency: z.string().max(50).optional(),
    gpuChipset: z.string().max(100).optional(),
    vram: z.number().int().positive().optional(),
    powerConnectors: z.string().max(100).optional(),
    recommendedPsu: z.number().int().positive().optional(),
    slotWidth: z.string().optional(),
    length: z.number().int().positive().optional(),
    storageCapacity: z.number().int().positive().optional(),
    storageInterface: z.string().max(50).optional(),
    formFactorStorage: z.string().max(50).optional(),
    readSpeed: z.number().int().positive().optional(),
    writeSpeed: z.number().int().positive().optional(),
    wattage: z.number().int().positive().optional(),
    efficiency: z.string().max(50).optional(),
    modular: z.string().max(50).optional(),
    coolerType: coolerTypeSchema.optional(),
    compatibleSockets: z.array(z.string()).optional(),
    maxTdp: z.number().int().positive().optional(),
    radiatorSize: z.number().int().positive().optional(),
    height: z.number().int().positive().optional(),
    maxGpuLength: z.number().int().positive().optional(),
    maxCoolerHeight: z.number().int().positive().optional(),
    maxPsuLength: z.number().int().positive().optional(),
    frontFans: z.string().max(50).optional(),
    topFans: z.string().max(50).optional(),
    rearFans: z.string().max(50).optional(),
    radiatorSupport: z.string().max(100).optional(),
    driveBays25: z.number().int().optional(),
    driveBays35: z.number().int().optional(),
    fanSize: z.number().int().positive().optional(),
    fanRpm: z.string().max(50).optional(),
    noiseLevel: z.string().optional(),
    additionalSpecs: z.record(z.string(), z.any()).optional()
});

export const updateComponentSpecsSchema = createComponentSpecsSchema.partial();

export type CreateComponentSpecsT = z.infer<typeof createComponentSpecsSchema>;
export type UpdateComponentSpecsT = z.infer<typeof updateComponentSpecsSchema>;

// PC Build schemas
export const createPcBuildSchema = z.object({
    name: z.string().min(1).max(255).default("My PC Build"),
    description: z.string().optional(),
    processorId: z.string().optional(),
    motherboardId: z.string().optional(),
    memoryId: z.string().optional(),
    memoryQuantity: z.number().int().min(1).max(8).default(1),
    graphicCardId: z.string().optional(),
    ssdNvmeId: z.string().optional(),
    hardDiskId: z.string().optional(),
    powerSupplyId: z.string().optional(),
    coolerId: z.string().optional(),
    pcCaseId: z.string().optional(),
    fanIds: z.array(z.string()).optional(),
    extraSsdNvmeIds: z.array(z.string()).optional(),
    extraHardDiskIds: z.array(z.string()).optional(),
    monitorIds: z.array(z.string()).optional(),
    softwareIds: z.array(z.string()).optional(),
    keyboardId: z.string().optional(),
    mouseId: z.string().optional(),
    mousePadId: z.string().optional(),
    headsetId: z.string().optional(),
    speakerId: z.string().optional(),
    upsId: z.string().optional(),
    tableId: z.string().optional(),
    chairId: z.string().optional(),
    thermalPasteId: z.string().optional(),
    cableIds: z.array(z.string()).optional(),
    isPublic: z.boolean().default(false),
    isTemplate: z.boolean().default(false)
});

export const updatePcBuildSchema = createPcBuildSchema.partial();

export type CreatePcBuildT = z.infer<typeof createPcBuildSchema>;
export type UpdatePcBuildT = z.infer<typeof updatePcBuildSchema>;

// Compatibility check schema
export const compatibilityCheckSchema = z.object({
    processorId: z.string().optional(),
    motherboardId: z.string().optional(),
    memoryId: z.string().optional(),
    memoryQuantity: z.number().int().min(1).max(8).optional(),
    graphicCardId: z.string().optional(),
    ssdNvmeId: z.string().optional(),
    hardDiskId: z.string().optional(),
    powerSupplyId: z.string().optional(),
    coolerId: z.string().optional(),
    pcCaseId: z.string().optional(),
    fanIds: z.array(z.string()).optional(),
    extraSsdNvmeIds: z.array(z.string()).optional(),
    extraHardDiskIds: z.array(z.string()).optional()
});

export const getCompatibleComponentsSchema = z.object({
    componentType: componentTypeSchema,
    buildId: z.string().optional(),
    currentComponents: z
        .object({
            processorId: z.string().optional(),
            motherboardId: z.string().optional(),
            memoryId: z.string().optional(),
            graphicCardId: z.string().optional(),
            pcCaseId: z.string().optional(),
            powerSupplyId: z.string().optional()
        })
        .optional()
});

// Compatibility rule schemas
export const createCompatibilityRuleSchema = z.object({
    name: z.string().min(1).max(255),
    description: z.string().optional(),
    ruleType: z.string().max(50),
    primaryComponent: componentTypeSchema,
    secondaryComponent: componentTypeSchema.optional(),
    ruleDefinition: z.object({
        condition: z.string(),
        parameters: z.record(z.string(), z.any()),
        errorMessage: z.string().optional(),
        warningMessage: z.string().optional()
    }),
    severity: z.enum(["error", "warning", "info"]).default("error"),
    isActive: z.boolean().default(true),
    priority: z.number().int().default(0)
});

export const updateCompatibilityRuleSchema =
    createCompatibilityRuleSchema.partial();

export type CreateCompatibilityRuleT = z.infer<
    typeof createCompatibilityRuleSchema
>;
export type UpdateCompatibilityRuleT = z.infer<
    typeof updateCompatibilityRuleSchema
>;

// Query schemas
export const getPcBuildsQuerySchema = z.object({
    userId: z.string().optional(),
    isPublic: z.coerce.boolean().optional(),
    isTemplate: z.coerce.boolean().optional(),
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(100).default(20)
});

export const getComponentsQuerySchema = z.object({
    componentType: componentTypeSchema.optional(),
    socketType: socketTypeSchema.optional(),
    memoryType: memoryTypeSchema.optional(),
    formFactor: formFactorSchema.optional(),
    minPrice: z.coerce.number().positive().optional(),
    maxPrice: z.coerce.number().positive().optional(),
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(100).default(20)
});
