// Configuration Constants

const CONFIG = {
    // World Generation
    WORLD_WIDTH: 200,
    WORLD_HEIGHT: 150,
    SEA_LEVEL: 0.35,
    NOISE_SCALE: 0.02,
    OCTAVES: 6,
    PERSISTENCE: 0.5,
    LACUNARITY: 2.0,

    // Simulation
    TICKS_PER_YEAR: 12,
    BASE_YEAR: 1,
    INITIAL_CIVS: 10,
    MIN_CIV_SPACING: 30,
    STARTING_POPULATION: 50,

    // Citizens
    MAX_LIFE: 80,
    MIN_CHILD_AGE: 16,
    MAX_CHILD_AGE: 40,
    CHILD_CHANCE: 0.3,
    MIGRATION_CHANCE: 0.01,
    DEATH_BASE_CHANCE: 0.02,
    EDUCATION_RATE: 0.5,

    // Economy
    BASE_PRICE_FOOD: 2,
    BASE_PRICE_WOOD: 3,
    BASE_PRICE_STONE: 4,
    BASE_PRICE_IRON: 8,
    BASE_PRICE_GOLD: 20,
    TAX_RATE_MIN: 0.05,
    TAX_RATE_MAX: 0.4,
    INFLATION_RATE: 0.02,
    TRADE_ROUTE_BONUS: 1.2,

    // Government
    STABILITY_THRESHOLD_REVOLT: 20,
    LOYALTY_THRESHOLD_COUP: 30,
    ELECTION_INTERVAL: 10,
    CORRUPTION_BASE: 0.1,

    // Technology
    TECH_BASE_COST: 100,
    TECH_COST_MULTIPLIER: 1.5,
    SCHOLAR_RESEARCH_RATE: 0.1,

    // Military
    ARMY_FOOD_COST: 10,
    ARMY_MORALE_DRAIN: 0.1,
    DEFENDER_ADVANTAGE: 1.3,
    ATTRITION_RATE: 0.05,

    // Events
    EVENT_BASE_CHANCE: 0.05,
    PLAGUE_CHANCE: 0.02,
    DISASTER_CHANCE: 0.03,
    BOOM_CHANCE: 0.04,

    // Rendering
    TILE_SIZE: 4,
    MINIMAP_SCALE: 0.4,
    FPS_UPDATE_INTERVAL: 500,

    // Performance
    BATCH_SIZE: 100,
    MAX_SETTLEMENTS: 200,
    MAX_CITIZENS: 50000
};

// Terrain Types
const TERRAIN = {
    OCEAN: 0,
    PLAINS: 1,
    FOREST: 2,
    HILLS: 3,
    MOUNTAINS: 4,
    DESERT: 5,
    SWAMP: 6,
    TUNDRA: 7,
    JUNGLE: 8
};

// Terrain Properties
const TERRAIN_PROPS = {
    [TERRAIN.OCEAN]:     { name: 'Ocean',     food: 0, defense: 0, movement: 0.5, resources: ['fish'],      color: '#4a90d9' },
    [TERRAIN.PLAINS]:    { name: 'Plains',    food: 8, defense: 2, movement: 1.0, resources: ['food'],      color: '#7ec850' },
    [TERRAIN.FOREST]:    { name: 'Forest',    food: 5, defense: 5, movement: 0.7, resources: ['wood'],      color: '#2d7a2d' },
    [TERRAIN.HILLS]:     { name: 'Hills',     food: 4, defense: 7, movement: 0.5, resources: ['stone','iron'], color: '#8b7355' },
    [TERRAIN.MOUNTAINS]: { name: 'Mountains', food: 1, defense: 9, movement: 0.2, resources: ['stone','gold'], color: '#6b6b6b' },
    [TERRAIN.DESERT]:    { name: 'Desert',    food: 2, defense: 1, movement: 0.8, resources: ['clay'],      color: '#e8d282' },
    [TERRAIN.SWAMP]:     { name: 'Swamp',     food: 3, defense: 4, movement: 0.3, resources: ['clay'],      color: '#5a7a5a' },
    [TERRAIN.TUNDRA]:    { name: 'Tundra',    food: 2, defense: 3, movement: 0.6, resources: ['wood'],      color: '#c8d8e8' },
    [TERRAIN.JUNGLE]:    { name: 'Jungle',    food: 6, defense: 6, movement: 0.4, resources: ['wood','spices'], color: '#1a6b1a' }
};

// Resources
const RESOURCES = {
    FOOD: 'food',
    WOOD: 'wood',
    STONE: 'stone',
    CLAY: 'clay',
    IRON: 'iron',
    COPPER: 'copper',
    GOLD: 'gold',
    COAL: 'coal',
    HORSES: 'horses',
    FRESH_WATER: 'fresh_water'
};

// Jobs
const JOBS = {
    FARMER: 'farmer',
    MINER: 'miner',
    LUMBERJACK: 'lumberjack',
    BLACKSMITH: 'blacksmith',
    MERCHANT: 'merchant',
    BUILDER: 'builder',
    FISHER: 'fisher',
    SOLDIER: 'soldier',
    GUARD: 'guard',
    SCHOLAR: 'scholar',
    PRIEST: 'priest',
    DOCTOR: 'doctor',
    ENGINEER: 'engineer',
    NOBLE: 'noble',
    POLITICIAN: 'politician',
    DIPLOMAT: 'diplomat',
    ARTIST: 'artist'
};

// Job Properties
const JOB_PROPS = {
    [JOBS.FARMER]:     { produces: 'food',     skill: 'farming',   education: 0,  wage: 2 },
    [JOBS.MINER]:      { produces: 'stone',    skill: 'mining',    education: 10, wage: 3 },
    [JOBS.LUMBERJACK]: { produces: 'wood',     skill: 'woodwork',  education: 0,  wage: 2 },
    [JOBS.BLACKSMITH]: { produces: 'metal',    skill: 'smithing',  education: 30, wage: 5 },
    [JOBS.MERCHANT]:   { produces: 'trade',    skill: 'trade',     education: 20, wage: 6 },
    [JOBS.BUILDER]:    { produces: 'buildings', skill: 'building', education: 15, wage: 4 },
    [JOBS.FISHER]:     { produces: 'food',     skill: 'fishing',   education: 0,  wage: 2 },
    [JOBS.SOLDIER]:    { produces: 'defense',  skill: 'combat',    education: 10, wage: 3 },
    [JOBS.GUARD]:      { produces: 'security', skill: 'combat',    education: 5,  wage: 2 },
    [JOBS.SCHOLAR]:    { produces: 'research', skill: 'scholar',   education: 60, wage: 4 },
    [JOBS.PRIEST]:     { produces: 'faith',    skill: 'faith',     education: 40, wage: 3 },
    [JOBS.DOCTOR]:     { produces: 'health',   skill: 'medicine',  education: 70, wage: 6 },
    [JOBS.ENGINEER]:   { produces: 'tech',     skill: 'engineering', education: 70, wage: 7 },
    [JOBS.NOBLE]:      { produces: 'influence', skill: 'nobility', education: 50, wage: 10 },
    [JOBS.POLITICIAN]: { produces: 'governance', skill: 'politics', education: 60, wage: 8 },
    [JOBS.DIPLOMAT]:   { produces: 'diplomacy', skill: 'diplomacy', education: 50, wage: 5 },
    [JOBS.ARTIST]:     { produces: 'culture',  skill: 'art',       education: 40, wage: 3 }
};

// Government Types
const GOVERNMENT_TYPES = {
    ABSOLUTE_MONARCHY: 'absolute_monarchy',
    CONSTITUTIONAL_MONARCHY: 'constitutional_monarchy',
    TRIBAL_COUNCIL: 'tribal_council',
    REPUBLIC: 'republic',
    DEMOCRACY: 'democracy',
    OLIGARCHY: 'oligarchy',
    ARISTOCRACY: 'aristocracy',
    THEOCRACY: 'theocracy',
    MILITARY_DICTATORSHIP: 'military_dictatorship',
    MERCHANT_REPUBLIC: 'merchant_republic',
    DIRECT_DEMOCRACY: 'direct_democracy',
    NOMADIC_CONFEDERATION: 'nomadic_confederation'
};

// Government Properties
const GOV_PROPS = {
    [GOVERNMENT_TYPES.ABSOLUTE_MONARCHY]:     { tax: 0.3, corruption: 0.1, stability: 0.6, military: 0.9, happiness: 0.5, research: 0.5, trade: 0.5 },
    [GOVERNMENT_TYPES.CONSTITUTIONAL_MONARCHY]: { tax: 0.2, corruption: 0.05, stability: 0.8, military: 0.6, happiness: 0.7, research: 0.7, trade: 0.7 },
    [GOVERNMENT_TYPES.TRIBAL_COUNCIL]:        { tax: 0.1, corruption: 0.2, stability: 0.4, military: 0.4, happiness: 0.6, research: 0.3, trade: 0.3 },
    [GOVERNMENT_TYPES.REPUBLIC]:              { tax: 0.2, corruption: 0.15, stability: 0.6, military: 0.6, happiness: 0.6, research: 0.7, trade: 0.7 },
    [GOVERNMENT_TYPES.DEMOCRACY]:             { tax: 0.15, corruption: 0.1, stability: 0.7, military: 0.4, happiness: 0.8, research: 0.8, trade: 0.8 },
    [GOVERNMENT_TYPES.OLIGARCHY]:             { tax: 0.3, corruption: 0.25, stability: 0.5, military: 0.6, happiness: 0.4, research: 0.5, trade: 0.8 },
    [GOVERNMENT_TYPES.ARISTOCRACY]:           { tax: 0.25, corruption: 0.15, stability: 0.7, military: 0.7, happiness: 0.5, research: 0.6, trade: 0.6 },
    [GOVERNMENT_TYPES.THEOCRACY]:             { tax: 0.25, corruption: 0.15, stability: 0.8, military: 0.5, happiness: 0.5, research: 0.4, trade: 0.4 },
    [GOVERNMENT_TYPES.MILITARY_DICTATORSHIP]: { tax: 0.35, corruption: 0.1, stability: 0.4, military: 0.95, happiness: 0.3, research: 0.3, trade: 0.3 },
    [GOVERNMENT_TYPES.MERCHANT_REPUBLIC]:     { tax: 0.15, corruption: 0.1, stability: 0.6, military: 0.4, happiness: 0.7, research: 0.6, trade: 0.9 },
    [GOVERNMENT_TYPES.DIRECT_DEMOCRACY]:      { tax: 0.15, corruption: 0.05, stability: 0.5, military: 0.3, happiness: 0.8, research: 0.9, trade: 0.7 },
    [GOVERNMENT_TYPES.NOMADIC_CONFEDERATION]: { tax: 0.05, corruption: 0.2, stability: 0.5, military: 0.7, happiness: 0.6, research: 0.2, trade: 0.4 }
};

// Technologies
const TECHNOLOGIES = {
    AGRICULTURE: 'agriculture',
    WRITING: 'writing',
    BRONZE_WORKING: 'bronze_working',
    IRON_WORKING: 'iron_working',
    ENGINEERING: 'engineering',
    MATHEMATICS: 'mathematics',
    MEDICINE: 'medicine',
    NAVIGATION: 'navigation',
    ARCHITECTURE: 'architecture',
    EDUCATION: 'education',
    GUNPOWDER: 'gunpowder',
    INDUSTRIALIZATION: 'industrialization',
    ELECTRICITY: 'electricity',
    COMPUTING: 'computing'
};

// Tech Effects
const TECH_EFFECTS = {
    [TECHNOLOGIES.AGRICULTURE]:      { food: 1.2, pop_growth: 1.1 },
    [TECHNOLOGIES.WRITING]:          { trade: 1.2, research: 1.1 },
    [TECHNOLOGIES.BRONZE_WORKING]:   { military: 1.15, mining: 1.1 },
    [TECHNOLOGIES.IRON_WORKING]:     { military: 1.25, mining: 1.2 },
    [TECHNOLOGIES.ENGINEERING]:      { building: 1.3, defense: 1.2 },
    [TECHNOLOGIES.MATHEMATICS]:      { research: 1.2, trade: 1.1 },
    [TECHNOLOGIES.MEDICINE]:         { health: 1.3, happiness: 1.1 },
    [TECHNOLOGIES.NAVIGATION]:       { trade: 1.3, movement: 1.2 },
    [TECHNOLOGIES.ARCHITECTURE]:     { building: 1.2, happiness: 1.1 },
    [TECHNOLOGIES.EDUCATION]:        { research: 1.4, education: 1.3 },
    [TECHNOLOGIES.GUNPOWDER]:        { military: 1.4 },
    [TECHNOLOGIES.INDUSTRIALIZATION]:{ production: 1.5, trade: 1.2 },
    [TECHNOLOGIES.ELECTRICITY]:      { production: 1.3, research: 1.3 },
    [TECHNOLOGIES.COMPUTING]:        { research: 2.0, trade: 1.5 }
};

// Tech Prerequisites
const TECH_PREREQUISITES = {
    [TECHNOLOGIES.WRITING]:          [TECHNOLOGIES.AGRICULTURE],
    [TECHNOLOGIES.BRONZE_WORKING]:   [TECHNOLOGIES.AGRICULTURE],
    [TECHNOLOGIES.IRON_WORKING]:     [TECHNOLOGIES.BRONZE_WORKING],
    [TECHNOLOGIES.ENGINEERING]:      [TECHNOLOGIES.IRON_WORKING, TECHNOLOGIES.MATHEMATICS],
    [TECHNOLOGIES.MATHEMATICS]:      [TECHNOLOGIES.WRITING],
    [TECHNOLOGIES.MEDICINE]:         [TECHNOLOGIES.WRITING],
    [TECHNOLOGIES.NAVIGATION]:       [TECHNOLOGIES.BRONZE_WORKING],
    [TECHNOLOGIES.ARCHITECTURE]:     [TECHNOLOGIES.ENGINEERING],
    [TECHNOLOGIES.EDUCATION]:        [TECHNOLOGIES.WRITING],
    [TECHNOLOGIES.GUNPOWDER]:        [TECHNOLOGIES.IRON_WORKING],
    [TECHNOLOGIES.INDUSTRIALIZATION]:[TECHNOLOGIES.GUNPOWDER, TECHNOLOGIES.ENGINEERING],
    [TECHNOLOGIES.ELECTRICITY]:      [TECHNOLOGIES.INDUSTRIALIZATION],
    [TECHNOLOGIES.COMPUTING]:        [TECHNOLOGIES.ELECTRICITY]
};

// Personality Traits
const PERSONALITY_TRAITS = {
    BRAVE: 'brave',
    GREEDY: 'greedy',
    HONEST: 'honest',
    AMBITIOUS: 'ambitious',
    LAZY: 'lazy',
    CURIOUS: 'curious',
    LOYAL: 'loyal',
    AGGRESSIVE: 'aggressive',
    GENEROUS: 'generous',
    CREATIVE: 'creative',
    PATIENT: 'patient',
    RECKLESS: 'reckless'
};

// Diplomacy Relations
const RELATION_TYPES = {
    WAR: -100,
    HOSTILE: -50,
    UNFRIENDLY: -25,
    NEUTRAL: 0,
    FRIENDLY: 25,
    ALLIED: 50,
    VASSAL: 75,
    UNION: 100
};

// Diplomacy Actions
const DIPLOMACY_ACTIONS = {
    ALLIANCE: 'alliance',
    TRADE_AGREEMENT: 'trade_agreement',
    EMBARGO: 'embargo',
    THREAT: 'threat',
    PEACE_TREATY: 'peace_treaty',
    MARRIAGE_ALLIANCE: 'marriage_alliance',
    TRIBUTE: 'tribute',
    MILITARY_PACT: 'military_pact',
    DECLARE_WAR: 'declare_war'
};

// Events
const EVENT_TYPES = {
    DROUGHT: 'drought',
    FLOOD: 'flood',
    EARTHQUAKE: 'earthquake',
    PLAGUE: 'plague',
    REVOLUTION: 'revolution',
    GOLDEN_AGE: 'golden_age',
    RELIGIOUS_MOVEMENT: 'religious_movement',
    ECONOMIC_BOOM: 'economic_boom',
    MARKET_CRASH: 'market_crash',
    MIGRATION_WAVE: 'migration_wave',
    VOLCANO: 'volcano'
};

// Map Layer Keys
const LAYERS = {
    TERRAIN: 'terrain',
    BORDERS: 'borders',
    SETTLEMENTS: 'settlements',
    TRADE: 'trade',
    ARMIES: 'armies',
    RESOURCES: 'resources'
};
