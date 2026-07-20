// Civilization System

let nextCivId = 1;

class Civilization {
    constructor(params = {}) {
        this.id = nextCivId++;
        this.name = params.name || 'Unknown';
        this.culture = params.culture || generateCultureName(window.gameRng);
        this.language = params.language || generateLanguageName(window.gameRng);
        this.religion = params.religion || generateReligionName(window.gameRng);
        this.flagColors = generateFlagColors(window.gameRng);

        this.settlements = [];
        this.capital = null;

        this.government = new Government();
        this.economy = new Economy();

        this.technology = [];
        this.researchProgress = 0;
        this.currentResearch = null;

        this.diplomacy = {};
        this.wars = [];
        this.alliances = [];

        this.military = {
            soldiers: [],
            armies: [],
            power: 0,
            morale: 80
        };

        this.happiness = 60;
        this.stability = 70;
        this.wealth = 100;
        this.population = 0;
        this.territory = 0;

        this.decisions = [];
        this.lastDecision = 0;
        this.decisionCooldown = 5;

        this.expansionTarget = null;
        this.warTarget = null;
        this.tradeTarget = null;

        this.isAlive = true;
        this.founded = params.founded || 0;
    }

    initialize(world) {
        // Find suitable settlement location
        const avoidPositions = world.settlements.map(s => ({ x: s.x, y: s.y }));
        const site = world.findSuitableSettlementSite(avoidPositions);

        if (!site) return false;

        // Create capital
        const capital = createSettlement({
            name: this.name,
            x: site.x,
            y: site.y,
            culture: this.culture,
            religion: this.religion
        }, window.gameRng);

        capital.isCapital = true;
        capital.owner = this;

        world.addSettlement(capital);
        this.settlements.push(capital);
        this.capital = capital;

        // Initialize economy
        this.economy.initialize(this.settlements);

        // Set initial government leader
        this.government.changeLeader(null);

        return true;
    }

    tick(year, month) {
        if (!this.isAlive) return;

        // Update government
        this.government.tick(year, month, this);

        // Update economy
        this.economy.tick(this.settlements, year);

        // Update settlements
        for (const settlement of this.settlements) {
            settlement.tick(year, month);
        }

        // Update military
        this.updateMilitary();

        // Update technology
        this.updateTechnology(year);

        // Update diplomacy
        this.updateDiplomacy(year);

        // Make decisions
        if (month === 0 && year - this.lastDecision >= this.decisionCooldown) {
            this.makeDecisions(year);
            this.lastDecision = year;
        }

        // Update civilization stats
        this.updateStats();
    }

    updateMilitary() {
        // Update army positions and status
        for (const army of this.military.armies) {
            army.tick();
        }

        // Calculate military power
        let totalPower = 0;
        for (const settlement of this.settlements) {
            const soldiers = settlement.getSoldiers();
            totalPower += soldiers.length * 2;
        }

        // Tech bonus
        if (this.hasTech(TECHNOLOGIES.BRONZE_WORKING)) totalPower *= 1.15;
        if (this.hasTech(TECHNOLOGIES.IRON_WORKING)) totalPower *= 1.25;
        if (this.hasTech(TECHNOLOGIES.GUNPOWDER)) totalPower *= 1.4;

        // Government bonus
        totalPower *= (this.government.getMilitaryOrganization() + 0.5);

        this.military.power = totalPower;
    }

    updateTechnology(year) {
        // Research progress
        const scientists = this.getScientists();
        let researchRate = scientists.length * CONFIG.SCHOLAR_RESEARCH_RATE;

        // Education bonus
        const avgEducation = this.getAverageEducation();
        researchRate *= (1 + avgEducation * 0.01);

        // Government bonus
        researchRate *= this.government.getResearchSpeed();

        // Tech bonus
        if (this.hasTech(TECHNOLOGIES.EDUCATION)) researchRate *= 1.4;
        if (this.hasTech(TECHNOLOGIES.WRITING)) researchRate *= 1.1;
        if (this.hasTech(TECHNOLOGIES.MATHEMATICS)) researchRate *= 1.2;

        this.researchProgress += researchRate;

        // Check if research complete
        if (this.currentResearch) {
            const techCost = this.getTechCost(this.currentResearch);
            if (this.researchProgress >= techCost) {
                this.completeResearch(this.currentResearch);
                this.researchProgress = 0;
                this.currentResearch = null;
            }
        }

        // Auto-select research if none selected
        if (!this.currentResearch) {
            this.selectResearch();
        }
    }

    getTechCost(tech) {
        let cost = CONFIG.TECH_BASE_COST;
        const techIndex = Object.values(TECHNOLOGIES).indexOf(tech);
        cost *= Math.pow(CONFIG.TECH_COST_MULTIPLIER, Math.floor(techIndex / 3));
        return cost;
    }

    selectResearch() {
        // Find available technologies
        const available = this.getAvailableTechs();
        if (available.length === 0) return;

        // Prioritize based on situation
        let bestTech = null;
        let bestScore = -Infinity;

        for (const tech of available) {
            let score = 0;

            // Base score
            score += 10;

            // Military tech if at war
            if (this.wars.length > 0 && this.isMilitaryTech(tech)) {
                score += 20;
            }

            // Economic tech if peaceful
            if (this.wars.length === 0 && this.isEconomicTech(tech)) {
                score += 15;
            }

            // Random factor
            score += Math.random() * 10;

            if (score > bestScore) {
                bestScore = score;
                bestTech = tech;
            }
        }

        if (bestTech) {
            this.currentResearch = bestTech;
        }
    }

    getAvailableTechs() {
        return Object.values(TECHNOLOGIES).filter(tech => {
            // Already researched
            if (this.hasTech(tech)) return false;

            // Check prerequisites
            const prereqs = TECH_PREREQUISITES[tech] || [];
            return prereqs.every(p => this.hasTech(p));
        });
    }

    isMilitaryTech(tech) {
        return [TECHNOLOGIES.BRONZE_WORKING, TECHNOLOGIES.IRON_WORKING,
                TECHNOLOGIES.GUNPOWDER].includes(tech);
    }

    isEconomicTech(tech) {
        return [TECHNOLOGIES.AGRICULTURE, TECHNOLOGIES.TRADING,
                TECHNOLOGIES.INDUSTRIALIZATION].includes(tech);
    }

    completeResearch(tech) {
        this.technology.push(tech);

        // Apply tech effects to all settlements
        for (const settlement of this.settlements) {
            settlement.addTech(tech);
        }

        // Log event
        if (window.gameEvents) {
            window.gameEvents.addEvent({
                type: 'research',
                year: window.gameYear,
                civilization: this.name,
                description: `${this.name} discovered ${tech}`
            });
        }
    }

    hasTech(tech) {
        return this.technology.includes(tech);
    }

    updateDiplomacy(year) {
        // Update relationships with other civilizations
        for (const [civId, relation] of Object.entries(this.diplomacy)) {
            // Relationships decay over time
            if (relation.value > 0) {
                relation.value -= 0.1;
            } else if (relation.value < 0) {
                relation.value += 0.1;
            }
        }
    }

    makeDecisions(year) {
        const decisions = [];

        // Evaluate possible decisions
        decisions.push(...this.evaluateExpansion());
        decisions.push(...this.evaluateMilitary());
        decisions.push(...this.evaluateEconomy());
        decisions.push(...this.evaluateDiplomacy());
        decisions.push(...this.evaluateInfrastructure());

        // Sort by priority
        decisions.sort((a, b) => b.priority - a.priority);

        // Execute top decision
        if (decisions.length > 0) {
            this.executeDecision(decisions[0]);
        }
    }

    evaluateExpansion() {
        const decisions = [];

        // Check if expansion is needed
        if (this.settlements.length < 10 && this.stability > 50) {
            decisions.push({
                type: 'expand',
                priority: 30 + (this.stability - 50) * 0.5,
                action: () => this.expand()
            });
        }

        return decisions;
    }

    evaluateMilitary() {
        const decisions = [];

        // Check for threats
        for (const [civId, relation] of Object.entries(this.diplomacy)) {
            if (relation.value < -50 && this.military.power > 50) {
                decisions.push({
                    type: 'declare_war',
                    priority: 40 + Math.abs(relation.value) * 0.3,
                    target: parseInt(civId),
                    action: () => this.declareWar(parseInt(civId))
                });
            }
        }

        // Check if currently at war
        if (this.wars.length > 0) {
            decisions.push({
                type: 'recruit_soldiers',
                priority: 50,
                action: () => this.recruitSoldiers()
            });
        }

        return decisions;
    }

    evaluateEconomy() {
        const decisions = [];

        // Check food security
        const avgFoodSecurity = this.getAverageFoodSecurity();
        if (avgFoodSecurity < 0.8) {
            decisions.push({
                type: 'build_farms',
                priority: 40 + (1 - avgFoodSecurity) * 30,
                action: () => this.buildFarms()
            });
        }

        // Check wealth
        if (this.wealth > 200) {
            decisions.push({
                type: 'invest',
                priority: 20,
                action: () => this.invest()
            });
        }

        return decisions;
    }

    evaluateDiplomacy() {
        const decisions = [];

        // Check for potential trade partners
        if (this.settlements.length > 1) {
            decisions.push({
                type: 'trade',
                priority: 15,
                action: () => this.seekTrade()
            });
        }

        // Check for alliance opportunities
        for (const [civId, relation] of Object.entries(this.diplomacy)) {
            if (relation.value > 30 && !this.alliances.includes(parseInt(civId))) {
                decisions.push({
                    type: 'alliance',
                    priority: 25,
                    target: parseInt(civId),
                    action: () => this.formAlliance(parseInt(civId))
                });
            }
        }

        return decisions;
    }

    evaluateInfrastructure() {
        const decisions = [];

        // Check education
        const avgEducation = this.getAverageEducation();
        if (avgEducation < 40 && this.wealth > 100) {
            decisions.push({
                type: 'build_university',
                priority: 20,
                action: () => this.buildUniversity()
            });
        }

        // Check happiness
        if (this.happiness < 40) {
            decisions.push({
                type: 'improve_happiness',
                priority: 35,
                action: () => this.improveHappiness()
            });
        }

        return decisions;
    }

    executeDecision(decision) {
        try {
            decision.action();
        } catch (e) {
            console.error('Decision failed:', decision.type, e);
        }
    }

    expand() {
        // Find suitable location near existing settlements
        const avoidPositions = this.settlements.map(s => ({ x: s.x, y: s.y }));

        // Try near each settlement
        for (const settlement of this.settlements) {
            const nearbySites = [];
            for (let dy = -20; dy <= 20; dy += 5) {
                for (let dx = -20; dx <= 20; dx += 5) {
                    const x = settlement.x + dx;
                    const y = settlement.y + dy;
                    if (x >= 0 && x < CONFIG.WORLD_WIDTH &&
                        y >= 0 && y < CONFIG.WORLD_HEIGHT) {
                        const terrain = window.gameWorld.getTerrainAt(x, y);
                        if (terrain !== TERRAIN.OCEAN && terrain !== TERRAIN.MOUNTAINS) {
                            nearbySites.push({ x, y });
                        }
                    }
                }
            }

            if (nearbySites.length > 0) {
                const site = nearbySites[Math.floor(Math.random() * nearbySites.length)];

                // Check if location is owned by another civ
                if (!this.isTileOwned(site.x, site.y)) {
                    const newSettlement = createSettlement({
                        name: generateName(window.gameRng, 'civilization'),
                        x: site.x,
                        y: site.y,
                        culture: this.culture,
                        religion: this.religion
                    }, window.gameRng);

                    newSettlement.owner = this;
                    window.gameWorld.addSettlement(newSettlement);
                    this.settlements.push(newSettlement);

                    // Log event
                    if (window.gameEvents) {
                        window.gameEvents.addEvent({
                            type: 'expansion',
                            year: window.gameYear,
                            civilization: this.name,
                            description: `${this.name} founded ${newSettlement.name}`
                        });
                    }

                    return true;
                }
            }
        }

        return false;
    }

    isTileOwned(x, y) {
        for (const civ of window.gameCivilizations) {
            if (civ === this || !civ.isAlive) continue;
            for (const settlement of civ.settlements) {
                if (distance(x, y, settlement.x, settlement.y) < 10) {
                    return true;
                }
            }
        }
        return false;
    }

    recruitSoldiers() {
        for (const settlement of this.settlements) {
            const recruitable = settlement.getRecruitableCitizens();
            const toRecruit = Math.min(recruitable.length, 5);

            for (let i = 0; i < toRecruit; i++) {
                recruitable[i].recruit();
            }
        }
    }

    buildFarms() {
        // Assign more farmers in settlements with low food
        for (const settlement of this.settlements) {
            if (settlement.getFoodSecurity() < 1) {
                const unemployed = settlement.citizens.filter(c => !c.occupation && c.age >= 14);
                for (const citizen of unemployed.slice(0, 5)) {
                    citizen.changeJob(JOBS.FARMER);
                }
            }
        }
    }

    invest() {
        // Invest wealth into settlements
        const investment = Math.floor(this.wealth * 0.1);
        if (investment > 0) {
            for (const settlement of this.settlements) {
                settlement.wealth += investment / this.settlements.length;
                settlement.happiness += 1;
            }
            this.wealth -= investment;
        }
    }

    seekTrade() {
        // Find potential trade partners
        for (const civ of window.gameCivilizations) {
            if (civ === this || !civ.isAlive) continue;

            const relation = this.diplomacy[civ.id];
            if (!relation || relation.value < -20) continue;

            // Propose trade agreement
            if (!relation.tradeActive && Math.random() < 0.3) {
                relation.tradeActive = true;
                civ.diplomacy[this.id] = civ.diplomacy[this.id] || { value: 0 };
                civ.diplomacy[this.id].tradeActive = true;

                if (window.gameEvents) {
                    window.gameEvents.addEvent({
                        type: 'trade',
                        year: window.gameYear,
                        civilization: this.name,
                        description: `${this.name} established trade with ${civ.name}`
                    });
                }
            }
        }
    }

    formAlliance(targetCivId) {
        const target = window.gameCivilizations.find(c => c.id === targetCivId);
        if (!target || !target.isAlive) return;

        this.alliances.push(targetCivId);
        target.alliances.push(this.id);

        this.diplomacy[targetCivId].value = 50;
        target.diplomacy[this.id].value = 50;

        if (window.gameEvents) {
            window.gameEvents.addEvent({
                type: 'alliance',
                year: window.gameYear,
                civilization: this.name,
                description: `${this.name} formed an alliance with ${target.name}`
            });
        }
    }

    declareWar(targetCivId) {
        const target = window.gameCivilizations.find(c => c.id === targetCivId);
        if (!target || !target.isAlive) return;

        this.wars.push(targetCivId);
        target.wars.push(this.id);

        this.diplomacy[targetCivId].value = -100;
        target.diplomacy[this.id].value = -100;

        // Remove any alliances
        this.alliances = this.alliances.filter(id => id !== targetCivId);
        target.alliances = target.alliances.filter(id => id !== this.id);

        if (window.gameEvents) {
            window.gameEvents.addEvent({
                type: 'war',
                year: window.gameYear,
                civilization: this.name,
                description: `${this.name} declared war on ${target.name}`
            });
        }
    }

    improveHappiness() {
        // Lower taxes temporarily
        this.government.taxRate = Math.max(0.05, this.government.taxRate - 0.05);

        // Invest in public works
        for (const settlement of this.settlements) {
            if (settlement.wealth > 50) {
                settlement.happiness += 5;
                settlement.wealth -= 20;
            }
        }
    }

    buildUniversity() {
        // Assign more scholars
        for (const settlement of this.settlements) {
            const unemployed = settlement.citizens.filter(c => !c.occupation && c.age >= 14);
            for (const citizen of unemployed.slice(0, 3)) {
                citizen.changeJob(JOBS.SCHOLAR);
            }
        }
    }

    getCapital() {
        return this.capital;
    }

    getScientists() {
        let scientists = [];
        for (const settlement of this.settlements) {
            scientists.push(...settlement.getScientists());
        }
        return scientists;
    }

    getAverageEducation() {
        let total = 0;
        let count = 0;
        for (const settlement of this.settlements) {
            for (const citizen of settlement.citizens) {
                total += citizen.education;
                count++;
            }
        }
        return count > 0 ? total / count : 0;
    }

    getAverageFoodSecurity() {
        let total = 0;
        for (const settlement of this.settlements) {
            total += settlement.getFoodSecurity();
        }
        return this.settlements.length > 0 ? total / this.settlements.length : 1;
    }

    getMilitaryPower() {
        return this.military.power;
    }

    getAverageLoyalty() {
        let total = 0;
        let count = 0;
        for (const settlement of this.settlements) {
            for (const citizen of settlement.citizens) {
                total += citizen.loyalty;
                count++;
            }
        }
        return count > 0 ? total / count : 70;
    }

    updateStats() {
        this.population = 0;
        this.wealth = 0;
        this.territory = this.settlements.length;

        for (const settlement of this.settlements) {
            this.population += settlement.population;
            this.wealth += settlement.wealth;
        }

        // Update happiness and stability averages
        let happinessSum = 0;
        let stabilitySum = 0;
        for (const settlement of this.settlements) {
            happinessSum += settlement.happiness;
            stabilitySum += settlement.stability;
        }
        this.happiness = this.settlements.length > 0 ?
            happinessSum / this.settlements.length : 50;
        this.stability = this.settlements.length > 0 ?
            stabilitySum / this.settlements.length : 50;

        // Check if civilization is dead
        if (this.settlements.length === 0) {
            this.isAlive = false;
        }
    }

    getGDP() {
        return this.economy.calculateGDP(this.settlements);
    }

    serialize() {
        return {
            id: this.id,
            name: this.name,
            culture: this.culture,
            language: this.language,
            religion: this.religion,
            flagColors: this.flagColors,
            government: this.government.serialize(),
            technology: [...this.technology],
            diplomacy: this.diplomacy,
            wars: [...this.wars],
            alliances: [...this.alliances],
            happiness: this.happiness,
            stability: this.stability,
            wealth: this.wealth,
            population: this.population,
            territory: this.territory,
            isAlive: this.isAlive,
            founded: this.founded
        };
    }
}

// Create initial civilizations
function createCivilizations(count, world) {
    const civilizations = [];

    for (let i = 0; i < count; i++) {
        const civ = new Civilization({
            name: generateName(window.gameRng, 'civilization'),
            founded: window.gameYear
        });

        if (civ.initialize(world)) {
            civilizations.push(civ);

            // Initialize diplomacy with other civs
            for (const other of civilizations) {
                if (other !== civ) {
                    civ.diplomacy[other.id] = {
                        value: Math.floor(Math.random() * 40 - 20),
                        tradeActive: false,
                        war: false,
                        alliance: false
                    };
                    other.diplomacy[civ.id] = {
                        value: Math.floor(Math.random() * 40 - 20),
                        tradeActive: false,
                        war: false,
                        alliance: false
                    };
                }
            }
        }
    }

    return civilizations;
}
