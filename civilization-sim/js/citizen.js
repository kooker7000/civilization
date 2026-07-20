// Citizen Simulation System

let nextCitizenId = 1;

class Citizen {
    constructor(params = {}) {
        this.id = nextCitizenId++;
        this.name = params.name || 'Unknown';
        this.age = params.age || 0;
        this.gender = params.gender || (Math.random() < 0.5 ? 'male' : 'female');
        this.health = params.health || 100;
        this.happiness = params.happiness || 70;
        this.education = params.education || 0;
        this.wealth = params.wealth || 10;

        this.family = {
            spouse: null,
            children: [],
            parents: []
        };

        this.home = params.home || null; // Settlement reference
        this.occupation = params.occupation || null;
        this.religion = params.religion || null;
        this.culture = params.culture || null;
        this.loyalty = params.loyalty || 70;

        this.skills = {
            farming: params.farmingSkill || Math.random() * 20,
            mining: params.miningSkill || Math.random() * 10,
            woodwork: params.woodworkSkill || Math.random() * 15,
            smithing: params.smithingSkill || Math.random() * 5,
            trade: params.tradeSkill || Math.random() * 10,
            building: params.buildingSkill || Math.random() * 10,
            fishing: params.fishingSkill || Math.random() * 10,
            combat: params.combatSkill || Math.random() * 10,
            scholar: params.scholarSkill || Math.random() * 5,
            faith: params.faithSkill || Math.random() * 5,
            medicine: params.medicineSkill || Math.random() * 3,
            engineering: params.engineeringSkill || Math.random() * 3,
            nobility: params.nobilitySkill || Math.random() * 5,
            politics: params.politicsSkill || Math.random() * 5,
            diplomacy: params.diplomacySkill || Math.random() * 5,
            art: params.artSkill || Math.random() * 5
        };

        this.personality = params.personality || this.generatePersonality();
        this.isAlive = true;
        this.isLeader = false;
        this.isSoldier = false;
    }

    generatePersonality() {
        const traits = Object.values(PERSONALITY_TRAITS);
        const count = 2 + Math.floor(Math.random() * 3);
        const selected = [];
        for (let i = 0; i < count; i++) {
            const trait = traits[Math.floor(Math.random() * traits.length)];
            if (!selected.includes(trait)) {
                selected.push(trait);
            }
        }
        return selected;
    }

    tick(year) {
        if (!this.isAlive) return;

        // Age
        this.age++;

        // Health changes
        this.updateHealth(year);

        // Happiness changes
        this.updateHappiness();

        // Education
        this.updateEducation();

        // Death check
        this.checkDeath(year);

        // Skills improvement
        this.improveSkills();
    }

    updateHealth(year) {
        // Base health decline with age
        if (this.age > 50) {
            this.health -= (this.age - 50) * 0.1;
        }

        // Random health events
        if (Math.random() < 0.02) {
            this.health -= Math.random() * 10;
        }

        // Doctor nearby helps
        if (this.home && this.home.hasJobType(JOBS.DOCTOR)) {
            this.health += 0.5;
        }

        this.health = clamp(this.health, 0, 100);
    }

    updateHappiness() {
        let happinessChange = 0;

        // Base happiness from health
        happinessChange += (this.health - 50) * 0.01;

        // Wealth effect
        if (this.wealth < 5) happinessChange -= 0.5;
        else if (this.wealth > 50) happinessChange += 0.3;

        // Unemployment
        if (!this.occupation) happinessChange -= 1;

        // Home settlement happiness
        if (this.home) {
            happinessChange += (this.home.happiness - 50) * 0.01;
        }

        this.happiness = clamp(this.happiness + happinessChange, 0, 100);
    }

    updateEducation() {
        // Education increases slowly over time if working certain jobs
        if (this.occupation === JOBS.SCHOLAR || this.occupation === JOBS.POLITICIAN) {
            this.education += CONFIG.EDUCATION_RATE;
        } else if (Math.random() < 0.1) {
            this.education += CONFIG.EDUCATION_RATE * 0.1;
        }

        this.education = clamp(this.education, 0, 100);
    }

    improveSkills() {
        // Skills improve based on occupation
        if (this.occupation) {
            const jobProps = JOB_PROPS[this.occupation];
            if (jobProps && jobProps.skill) {
                this.skills[jobProps.skill] = Math.min(100, this.skills[jobProps.skill] + 0.1);
            }
        }
    }

    checkDeath(year) {
        let deathChance = CONFIG.DEATH_BASE_CHANCE;

        // Age affects death chance
        if (this.age > 60) deathChance += (this.age - 60) * 0.005;
        if (this.age > 80) deathChance += (this.age - 80) * 0.01;

        // Health affects death chance
        if (this.health < 30) deathChance += (30 - this.health) * 0.002;

        // Random chance
        if (Math.random() < deathChance) {
            this.die();
        }
    }

    die() {
        this.isAlive = false;

        // Remove from family
        if (this.family.spouse) {
            this.family.spouse.family.spouse = null;
            this.family.spouse = null;
        }

        // Notify home settlement
        if (this.home) {
            this.home.onCitizenDeath(this);
        }
    }

    canMarry() {
        return this.age >= CONFIG.MIN_CHILD_AGE &&
               this.isAlive &&
               !this.family.spouse;
    }

    canHaveChildren() {
        return this.isAlive &&
               this.family.spouse &&
               this.age >= CONFIG.MIN_CHILD_AGE &&
               this.age <= CONFIG.MAX_CHILD_AGE &&
               this.health > 30;
    }

    marry(spouse) {
        if (!this.canMarry() || !spouse.canMarry()) return false;

        this.family.spouse = spouse;
        spouse.family.spouse = this;

        // Happiness boost
        this.happiness = Math.min(100, this.happiness + 10);
        spouse.happiness = Math.min(100, spouse.happiness + 10);

        return true;
    }

    haveChild(rng) {
        if (!this.canHaveChildren()) return null;

        if (Math.random() > CONFIG.CHILD_CHANCE) return null;

        const childGender = Math.random() < 0.5 ? 'male' : 'female';
        const childName = generateName(rng, 'person');

        const child = new Citizen({
            name: childName,
            age: 0,
            gender: childGender,
            health: 70 + Math.random() * 30,
            happiness: 80,
            home: this.home,
            culture: this.culture,
            religion: this.religion
        });

        // Set family relationships
        child.family.parents = [this.id, this.family.spouse?.id];
        this.family.children.push(child.id);
        if (this.family.spouse) {
            this.family.spouse.family.children.push(child.id);
        }

        return child;
    }

    findBestJob(settlement) {
        if (!settlement) return null;

        let bestJob = null;
        let bestScore = -Infinity;

        for (const [jobType, jobProps] of Object.entries(JOB_PROPS)) {
            // Check education requirement
            if (this.education < jobProps.education) continue;

            // Check if settlement needs this job
            const currentCount = settlement.getJobCount(jobType);
            const needed = settlement.getJobDemand(jobType);

            // Score based on skill, demand, and wage
            let score = 0;
            score += this.skills[jobProps.skill] * 2;
            score += (needed - currentCount) * 10;
            score += jobProps.wage * 2;

            // Personality bonuses
            if (this.personality.includes(PERSONALITY_TRAITS.AMBITIOUS) && jobProps.wage > 5) score += 5;
            if (this.personality.includes(PERSONALITY_TRAITS.LAZY) && jobProps.wage < 3) score -= 5;

            if (score > bestScore) {
                bestScore = score;
                bestJob = jobType;
            }
        }

        return bestJob;
    }

    changeJob(newJob) {
        if (this.occupation === newJob) return false;

        const oldJob = this.occupation;
        this.occupation = newJob;

        // Update home settlement
        if (this.home) {
            if (oldJob) this.home.removeWorker(oldJob);
            if (newJob) this.home.addWorker(newJob);
        }

        return true;
    }

    migrate(targetSettlement) {
        if (!this.home || !targetSettlement) return false;

        // Check happiness threshold for migration
        if (this.happiness > 50 && Math.random() > CONFIG.MIGRATION_CHANCE) {
            return false;
        }

        // Leave current settlement
        if (this.occupation) {
            this.home.removeWorker(this.occupation);
        }
        this.home.removeCitizen(this);

        // Join new settlement
        this.home = targetSettlement;
        targetSettlement.addCitizen(this);
        if (this.occupation) {
            targetSettlement.addWorker(this.occupation);
        }

        return true;
    }

    getLoyaltyModifier() {
        let modifier = 1.0;

        if (this.personality.includes(PERSONALITY_TRAITS.LOYAL)) modifier += 0.2;
        if (this.personality.includes(PERSONALITY_TRAITS.AMBITIOUS)) modifier -= 0.1;
        if (this.personality.includes(PERSONALITY_TRAITS.AGGRESSIVE)) modifier -= 0.1;

        if (this.happiness < 30) modifier -= 0.3;
        if (this.wealth < 5) modifier -= 0.2;

        return modifier;
    }

    canBeRecruited() {
        return this.isAlive &&
               this.age >= 16 &&
               this.age <= 50 &&
               this.health > 50 &&
               !this.isSoldier;
    }

    recruit() {
        if (!this.canBeRecruited()) return false;
        this.isSoldier = true;
        this.changeJob(JOBS.SOLDIER);
        return true;
    }

    discharge() {
        this.isSoldier = false;
        this.changeJob(null);
    }

    serialize() {
        return {
            id: this.id,
            name: this.name,
            age: this.age,
            gender: this.gender,
            health: this.health,
            happiness: this.happiness,
            education: this.education,
            wealth: this.wealth,
            family: {
                spouse: this.family.spouse?.id || null,
                children: [...this.family.children],
                parents: [...this.family.parents]
            },
            home: this.home?.id || null,
            occupation: this.occupation,
            religion: this.religion,
            culture: this.culture,
            loyalty: this.loyalty,
            skills: { ...this.skills },
            personality: [...this.personality],
            isAlive: this.isAlive,
            isLeader: this.isLeader,
            isSoldier: this.isSoldier
        };
    }
}

// Create initial population
function createInitialPopulation(count, settlement, rng, culture, religion) {
    const citizens = [];

    for (let i = 0; i < count; i++) {
        const age = rng.int(0, 40);
        const citizen = new Citizen({
            name: generateName(rng, 'person'),
            age,
            gender: rng.chance(0.5) ? 'male' : 'female',
            health: 60 + rng.int(0, 40),
            happiness: 50 + rng.int(0, 40),
            education: age > 10 ? rng.int(0, 20) : 0,
            wealth: rng.int(5, 20),
            home: settlement,
            culture: culture,
            religion: religion
        });

        citizens.push(citizen);
    }

    // Create some families
    const adults = citizens.filter(c => c.age >= CONFIG.MIN_CHILD_AGE);
    for (let i = 0; i < adults.length - 1; i += 2) {
        if (rng.chance(0.6)) {
            adults[i].marry(adults[i + 1]);
        }
    }

    return citizens;
}
