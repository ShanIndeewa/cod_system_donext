import { drizzle } from 'drizzle-orm/node-postgres';
import { Client } from 'pg';

// Define your rules table (adjust import if you have a schema file)
// import { compatibilityRules } from './schema';

const client = new Client({
  connectionString: 'postgresql://neondb_owner:npg_tEK8GQRAlwV1@ep-cool-morning-aic97a73-pooler.c-4.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require',
});

const rules = [
  {
    name: 'Processor–Motherboard Socket Match',
    description: 'Ensures the processor socket type matches the motherboard socket. Prevents incompatible CPU and motherboard combinations.',
    ruleType: 'socket_compatibility',
    primaryComponent: 'processor',
    secondaryComponent: 'motherboard',
    severity: 'error',
    isActive: true,
    priority: 10,
    ruleDefinition: {
      condition: 'socketType_match',
      parameters: { field: 'socketType', operator: 'equals' },
      errorMessage: 'This processor is not compatible with the selected motherboard — their sockets do not match (e.g. AM5 vs LGA1700).',
      warningMessage: '',
    },
  },
  {
    name: 'Memory–Motherboard Compatibility',
    description: 'Ensures the RAM memory type (DDR4/DDR5) is supported by the motherboard.',
    ruleType: 'memory_compatibility',
    primaryComponent: 'memory',
    secondaryComponent: 'motherboard',
    severity: 'error',
    isActive: true,
    priority: 9,
    ruleDefinition: {
      condition: 'memoryType_match',
      parameters: { field: 'memoryType', operator: 'equals' },
      errorMessage: 'The selected RAM is not compatible with this motherboard — memory types do not match (e.g. DDR4 vs DDR5).',
      warningMessage: '',
    },
  },
  {
    name: 'GPU–Power Supply Wattage Check',
    description: 'Warns when the power supply wattage may not be sufficient to support the selected graphics card.',
    ruleType: 'power_requirement',
    primaryComponent: 'graphic_card',
    secondaryComponent: 'power_supply',
    severity: 'warning',
    isActive: true,
    priority: 8,
    ruleDefinition: {
      condition: 'wattage_sufficient',
      parameters: { field: 'tdp', operator: 'less_than', target: 'wattage' },
      errorMessage: '',
      warningMessage: 'The selected power supply may not provide enough wattage for this graphics card. Consider a higher-wattage PSU.',
    },
  },
  {
    name: 'CPU Cooler–Socket Compatibility',
    description: 'Ensures the CPU cooler supports the processor\'s socket type.',
    ruleType: 'socket_compatibility',
    primaryComponent: 'cooler',
    secondaryComponent: 'processor',
    severity: 'error',
    isActive: true,
    priority: 7,
    ruleDefinition: {
      condition: 'socketType_match',
      parameters: { field: 'socketType', operator: 'includes' },
      errorMessage: 'The selected CPU cooler does not support the processor\'s socket type.',
      warningMessage: '',
    },
  },
  {
    name: 'PC Case–GPU Length Check',
    description: 'Checks that the graphics card length fits within the maximum GPU clearance of the PC case.',
    ruleType: 'physical_compatibility',
    primaryComponent: 'pc_case',
    secondaryComponent: 'graphic_card',
    severity: 'warning',
    isActive: true,
    priority: 6,
    ruleDefinition: {
      condition: 'gpu_length_fits',
      parameters: { field: 'maxGpuLength', operator: 'greater_than_or_equal', target: 'gpuLength' },
      errorMessage: '',
      warningMessage: 'The selected graphics card may be too long for this PC case. Please verify dimensions before purchasing.',
    },
  },
  {
    name: 'PC Case–CPU Cooler Height Check',
    description: 'Checks that the CPU cooler height fits within the maximum cooler clearance of the PC case.',
    ruleType: 'physical_compatibility',
    primaryComponent: 'pc_case',
    secondaryComponent: 'cooler',
    severity: 'warning',
    isActive: true,
    priority: 5,
    ruleDefinition: {
      condition: 'cooler_height_fits',
      parameters: { field: 'maxCoolerHeight', operator: 'greater_than_or_equal', target: 'coolerHeight' },
      errorMessage: '',
      warningMessage: 'The selected CPU cooler may be too tall for this PC case. Please verify dimensions before purchasing.',
    },
  },
];

async function main() {
  await client.connect();
  const db = drizzle(client);

  for (const rule of rules) {
    await db.query.compatibilityRules.insert({
      name: rule.name,
      description: rule.description,
      ruleType: rule.ruleType,
      primaryComponent: rule.primaryComponent,
      secondaryComponent: rule.secondaryComponent,
      severity: rule.severity,
      isActive: rule.isActive,
      priority: rule.priority,
      ruleDefinition: rule.ruleDefinition,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    console.log(`Inserted rule: ${rule.name}`);
  }

  await client.end();
  console.log('All compatibility rules seeded!');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
