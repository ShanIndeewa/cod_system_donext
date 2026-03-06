import { relations, sql } from "drizzle-orm";
import {
    boolean,
    decimal,
    index,
    integer,
    json,
    pgEnum,
    pgTable,
    text,
    varchar
} from "drizzle-orm/pg-core";
import { timestamps } from "./helpers";
import { users } from "./auth.schema";
import { products } from "./products.schema";

// Component types enum
export const componentTypeEnum = pgEnum("component_type", [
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

// Socket types enum
export const socketTypeEnum = pgEnum("socket_type", [
    "lga1700",
    "lga1200",
    "lga1151",
    "am5",
    "am4",
    "strx4",
    "other"
]);

// Memory type enum
export const memoryTypeEnum = pgEnum("memory_type", [
    "ddr5",
    "ddr4",
    "ddr3",
    "other"
]);

// Form factor enum
export const formFactorEnum = pgEnum("form_factor", [
    "atx",
    "micro_atx",
    "mini_itx",
    "e_atx",
    "other"
]);

// Cooler type enum
export const coolerTypeEnum = pgEnum("cooler_type", [
    "air",
    "aio_liquid",
    "custom_liquid"
]);

// Product Component Specifications table
export const productComponentSpecs = pgTable(
    "product_component_specs",
    {
        id: text("id")
            .primaryKey()
            .default(sql`gen_random_uuid()`),
        productId: text("product_id")
            .notNull()
            .unique()
            .references(() => products.id, { onDelete: "cascade" }),
        componentType: componentTypeEnum("component_type").notNull(),

        // Processor specs
        socketType: socketTypeEnum("socket_type"),
        cores: integer("cores"),
        threads: integer("threads"),
        baseClock: decimal("base_clock", { precision: 4, scale: 2 }),
        boostClock: decimal("boost_clock", { precision: 4, scale: 2 }),
        tdp: integer("tdp"),
        integratedGraphics: boolean("integrated_graphics").default(false),

        // Motherboard specs
        chipset: varchar("chipset", { length: 100 }),
        formFactor: formFactorEnum("form_factor"),
        memoryType: memoryTypeEnum("memory_type"),
        maxMemory: integer("max_memory"),
        memorySlots: integer("memory_slots"),
        pciSlots: integer("pci_slots"),
        m2Slots: integer("m2_slots"),
        sataSlots: integer("sata_slots"),

        // Memory specs
        memoryCapacity: integer("memory_capacity"),
        memorySpeed: integer("memory_speed"),
        memoryLatency: varchar("memory_latency", { length: 50 }),

        // Graphics Card specs
        gpuChipset: varchar("gpu_chipset", { length: 100 }),
        vram: integer("vram"),
        powerConnectors: varchar("power_connectors", { length: 100 }),
        recommendedPsu: integer("recommended_psu"),
        slotWidth: decimal("slot_width", { precision: 3, scale: 1 }),
        length: integer("length"),

        // Storage specs
        storageCapacity: integer("storage_capacity"),
        storageInterface: varchar("storage_interface", { length: 50 }),
        formFactorStorage: varchar("form_factor_storage", { length: 50 }),
        readSpeed: integer("read_speed"),
        writeSpeed: integer("write_speed"),

        // Power Supply specs
        wattage: integer("wattage"),
        efficiency: varchar("efficiency", { length: 50 }),
        modular: varchar("modular", { length: 50 }),

        // Cooler specs
        coolerType: coolerTypeEnum("cooler_type"),
        compatibleSockets: text("compatible_sockets").array(),
        maxTdp: integer("max_tdp"),
        radiatorSize: integer("radiator_size"),
        height: integer("height"),

        // PC Case specs
        maxGpuLength: integer("max_gpu_length"),
        maxCoolerHeight: integer("max_cooler_height"),
        maxPsuLength: integer("max_psu_length"),
        frontFans: varchar("front_fans", { length: 50 }),
        topFans: varchar("top_fans", { length: 50 }),
        rearFans: varchar("rear_fans", { length: 50 }),
        radiatorSupport: varchar("radiator_support", { length: 100 }),
        driveBays25: integer("drive_bays_25"),
        driveBays35: integer("drive_bays_35"),

        // Fan specs
        fanSize: integer("fan_size"),
        fanRpm: varchar("fan_rpm", { length: 50 }),
        noiseLevel: decimal("noise_level", { precision: 4, scale: 1 }),

        // Additional specifications
        additionalSpecs: json("additional_specs").$type<Record<string, any>>(),

        ...timestamps
    },
    (table) => [
        index("product_component_specs_product_idx").on(table.productId),
        index("product_component_specs_type_idx").on(table.componentType),
        index("product_component_specs_socket_idx").on(table.socketType),
        index("product_component_specs_memory_type_idx").on(table.memoryType),
        index("product_component_specs_form_factor_idx").on(table.formFactor)
    ]
);

// PC Build Configurations table
export const pcBuilds = pgTable(
    "pc_builds",
    {
        id: text("id")
            .primaryKey()
            .default(sql`gen_random_uuid()`),
        userId: text("user_id").references(() => users.id, { onDelete: "cascade" }),
        name: varchar("name", { length: 255 }).notNull().default("My PC Build"),
        description: text("description"),

        // Core components
        processorId: text("processor_id").references(() => products.id, {
            onDelete: "set null"
        }),
        motherboardId: text("motherboard_id").references(() => products.id, {
            onDelete: "set null"
        }),
        memoryId: text("memory_id").references(() => products.id, {
            onDelete: "set null"
        }),
        memoryQuantity: integer("memory_quantity").default(1),
        graphicCardId: text("graphic_card_id").references(() => products.id, {
            onDelete: "set null"
        }),
        ssdNvmeId: text("ssd_nvme_id").references(() => products.id, {
            onDelete: "set null"
        }),
        hardDiskId: text("hard_disk_id").references(() => products.id, {
            onDelete: "set null"
        }),
        powerSupplyId: text("power_supply_id").references(() => products.id, {
            onDelete: "set null"
        }),
        coolerId: text("cooler_id").references(() => products.id, {
            onDelete: "set null"
        }),
        pcCaseId: text("pc_case_id").references(() => products.id, {
            onDelete: "set null"
        }),

        // Additional components (arrays)
        fanIds: text("fan_ids").array().default([]),
        extraSsdNvmeIds: text("extra_ssd_nvme_ids").array().default([]),
        extraHardDiskIds: text("extra_hard_disk_ids").array().default([]),

        // Accessories
        monitorIds: text("monitor_ids").array().default([]),
        softwareIds: text("software_ids").array().default([]),
        keyboardId: text("keyboard_id").references(() => products.id, {
            onDelete: "set null"
        }),
        mouseId: text("mouse_id").references(() => products.id, {
            onDelete: "set null"
        }),
        mousePadId: text("mouse_pad_id").references(() => products.id, {
            onDelete: "set null"
        }),
        headsetId: text("headset_id").references(() => products.id, {
            onDelete: "set null"
        }),
        speakerId: text("speaker_id").references(() => products.id, {
            onDelete: "set null"
        }),
        upsId: text("ups_id").references(() => products.id, {
            onDelete: "set null"
        }),
        tableId: text("table_id").references(() => products.id, {
            onDelete: "set null"
        }),
        chairId: text("chair_id").references(() => products.id, {
            onDelete: "set null"
        }),
        thermalPasteId: text("thermal_paste_id").references(() => products.id, {
            onDelete: "set null"
        }),
        cableIds: text("cable_ids").array().default([]),

        // Totals and metadata
        totalPrice: decimal("total_price", { precision: 12, scale: 2 }),
        estimatedWattage: integer("estimated_wattage"),

        // Status
        isPublic: boolean("is_public").default(false),
        isTemplate: boolean("is_template").default(false),
        isPurchased: boolean("is_purchased").default(false),

        // Compatibility issues
        compatibilityIssues: json("compatibility_issues").$type<
            Array<{
                severity: "error" | "warning" | "info";
                component: string;
                message: string;
            }>
        >(),

        ...timestamps
    },
    (table) => [
        index("pc_builds_user_idx").on(table.userId),
        index("pc_builds_public_idx").on(table.isPublic),
        index("pc_builds_template_idx").on(table.isTemplate)
    ]
);

// Compatibility Rules table
export const compatibilityRules = pgTable(
    "compatibility_rules",
    {
        id: text("id")
            .primaryKey()
            .default(sql`gen_random_uuid()`),
        name: varchar("name", { length: 255 }).notNull(),
        description: text("description"),
        ruleType: varchar("rule_type", { length: 50 }).notNull(),

        primaryComponent: componentTypeEnum("primary_component").notNull(),
        secondaryComponent: componentTypeEnum("secondary_component"),

        ruleDefinition: json("rule_definition")
            .$type<{
                condition: string;
                parameters: Record<string, any>;
                errorMessage?: string;
                warningMessage?: string;
            }>()
            .notNull(),

        severity: varchar("severity", { length: 20 }).notNull().default("error"),
        isActive: boolean("is_active").default(true),
        priority: integer("priority").default(0),

        ...timestamps
    },
    (table) => [
        index("compatibility_rules_type_idx").on(table.ruleType),
        index("compatibility_rules_primary_idx").on(table.primaryComponent),
        index("compatibility_rules_active_idx").on(table.isActive)
    ]
);

// Relations
export const productComponentSpecsRelations = relations(
    productComponentSpecs,
    ({ one }) => ({
        product: one(products, {
            fields: [productComponentSpecs.productId],
            references: [products.id]
        })
    })
);

export const pcBuildsRelations = relations(pcBuilds, ({ one }) => ({
    user: one(users, {
        fields: [pcBuilds.userId],
        references: [users.id]
    }),
    processor: one(products, {
        fields: [pcBuilds.processorId],
        references: [products.id],
        relationName: "processor"
    }),
    motherboard: one(products, {
        fields: [pcBuilds.motherboardId],
        references: [products.id],
        relationName: "motherboard"
    }),
    memory: one(products, {
        fields: [pcBuilds.memoryId],
        references: [products.id],
        relationName: "memory"
    }),
    graphicCard: one(products, {
        fields: [pcBuilds.graphicCardId],
        references: [products.id],
        relationName: "graphicCard"
    }),
    ssdNvme: one(products, {
        fields: [pcBuilds.ssdNvmeId],
        references: [products.id],
        relationName: "ssdNvme"
    }),
    hardDisk: one(products, {
        fields: [pcBuilds.hardDiskId],
        references: [products.id],
        relationName: "hardDisk"
    }),
    powerSupply: one(products, {
        fields: [pcBuilds.powerSupplyId],
        references: [products.id],
        relationName: "powerSupply"
    }),
    cooler: one(products, {
        fields: [pcBuilds.coolerId],
        references: [products.id],
        relationName: "cooler"
    }),
    pcCase: one(products, {
        fields: [pcBuilds.pcCaseId],
        references: [products.id],
        relationName: "pcCase"
    }),
    keyboard: one(products, {
        fields: [pcBuilds.keyboardId],
        references: [products.id],
        relationName: "keyboard"
    }),
    mouse: one(products, {
        fields: [pcBuilds.mouseId],
        references: [products.id],
        relationName: "mouse"
    }),
    mousePad: one(products, {
        fields: [pcBuilds.mousePadId],
        references: [products.id],
        relationName: "mousePad"
    }),
    headset: one(products, {
        fields: [pcBuilds.headsetId],
        references: [products.id],
        relationName: "headset"
    }),
    speaker: one(products, {
        fields: [pcBuilds.speakerId],
        references: [products.id],
        relationName: "speaker"
    }),
    ups: one(products, {
        fields: [pcBuilds.upsId],
        references: [products.id],
        relationName: "ups"
    }),
    table: one(products, {
        fields: [pcBuilds.tableId],
        references: [products.id],
        relationName: "table"
    }),
    chair: one(products, {
        fields: [pcBuilds.chairId],
        references: [products.id],
        relationName: "chair"
    }),
    thermalPaste: one(products, {
        fields: [pcBuilds.thermalPasteId],
        references: [products.id],
        relationName: "thermalPaste"
    })
}));
