// Diplomacy System

class DiplomacyManager {
    constructor() {
        this.relationships = new Map(); // "civ1-civ2" -> relationship data
        this.treaties = [];
        this.history = [];
    }

    initialize(civilizations) {
        // Initialize relationships between all civilizations
        for (let i = 0; i < civilizations.length; i++) {
            for (let j = i + 1; j < civilizations.length; j++) {
                const civ1 = civilizations[i];
                const civ2 = civilizations[j];

                this.setRelationship(civ1.id, civ2.id, {
                    value: Math.floor(Math.random() * 40 - 20), // -20 to +20
                    tradeVolume: 0,
                    warHistory: 0,
                    allianceHistory: 0,
                    lastAction: null,
                    memory: []
                });
            }
        }
    }

    tick(civilizations, year) {
        // Update relationships
        for (const civ1 of civilizations) {
            if (!civ1.isAlive) continue;

            for (const civ2 of civilizations) {
                if (civ1 === civ2 || !civ2.isAlive) continue;

                this.updateRelationship(civ1, civ2, year);
            }
        }

        // Process treaties
        this.processTreaties(year);

        // AI diplomacy decisions
        for (const civ of civilizations) {
            if (!civ.isAlive) continue;
            this.processAIDiplomacy(civ, year);
        }
    }

    updateRelationship(civ1, civ2, year) {
        const rel = this.getRelationship(civ1.id, civ2.id);
        if (!rel) return;

        let change = 0;

        // Border proximity
        const borderDist = this.getBorderDistance(civ1, civ2);
        if (borderDist < 10) {
            change -= 0.5; // Tension from close borders
        }

        // Religious similarity
        if (civ1.religion === civ2.religion) {
            change += 0.2;
        } else {
            change -= 0.1;
        }

        // Cultural similarity
        if (civ1.culture === civ2.culture) {
            change += 0.1;
        }

        // Trade bonus
        if (rel.tradeVolume > 0) {
            change += 0.3;
        }

        // Military threat
        const power1 = civ1.getMilitaryPower();
        const power2 = civ2.getMilitaryPower();
        if (power1 > power2 * 2) {
            change -= 0.2; // civ2 fears civ1
        } else if (power2 > power1 * 2) {
            change -= 0.2; // civ1 fears civ2
        }

        // Apply change
        rel.value = clamp(rel.value + change, -100, 100);

        // Record memory
        if (Math.abs(change) > 1) {
            rel.memory.push({
                year,
                change,
                reason: this.getChangeReason(change, civ1, civ2)
            });

            // Keep only recent memory
            if (rel.memory.length > 10) {
                rel.memory.shift();
            }
        }
    }

    getChangeReason(change, civ1, civ2) {
        if (change < 0) return 'Growing tensions';
        return 'Improved relations';
    }

    getBorderDistance(civ1, civ2) {
        let minDist = Infinity;

        for (const s1 of civ1.settlements) {
            for (const s2 of civ2.settlements) {
                const dist = distance(s1.x, s1.y, s2.x, s2.y);
                if (dist < minDist) minDist = dist;
            }
        }

        return minDist;
    }

    processAIDiplomacy(civ, year) {
        // Evaluate diplomatic actions
        for (const other of window.gameCivilizations) {
            if (other === civ || !other.isAlive) continue;

            const rel = this.getRelationship(civ.id, other.id);
            if (!rel) continue;

            // War declaration
            if (rel.value < -70 && civ.military.power > other.getMilitaryPower() * 0.8) {
                if (Math.random() < 0.1) {
                    this.declareWar(civ, other, year);
                }
            }

            // Peace offer
            if (civ.wars.includes(other.id) && civ.military.power < other.getMilitaryPower() * 0.5) {
                if (Math.random() < 0.2) {
                    this.proposePeace(civ, other, year);
                }
            }

            // Alliance proposal
            if (rel.value > 50 && !civ.alliances.includes(other.id)) {
                if (Math.random() < 0.05) {
                    this.proposeAlliance(civ, other, year);
                }
            }

            // Trade agreement
            if (rel.value > 20 && !rel.tradeActive) {
                if (Math.random() < 0.1) {
                    this.establishTrade(civ, other, year);
                }
            }
        }
    }

    declareWar(civ1, civ2, year) {
        civ1.wars.push(civ2.id);
        civ2.wars.push(civ1.id);

        this.setRelationshipValue(civ1.id, civ2.id, -100);

        // Break alliances
        civ1.alliances = civ1.alliances.filter(id => id !== civ2.id);
        civ2.alliances = civ2.alliances.filter(id => id !== civ1.id);

        // Notify allies
        for (const allyId of civ1.alliances) {
            const ally = window.gameCivilizations.find(c => c.id === allyId);
            if (ally) {
                this.setRelationshipValue(ally.id, civ2.id,
                    (this.getRelationship(ally.id, civ2.id)?.value || 0) - 30);
            }
        }

        this.history.push({
            type: 'war',
            year,
            civ1: civ1.name,
            civ2: civ2.name
        });

        if (window.gameEvents) {
            window.gameEvents.addEvent({
                type: 'war',
                year,
                civilization: civ1.name,
                description: `${civ1.name} declared war on ${civ2.name}`
            });
        }
    }

    proposePeace(civ1, civ2, year) {
        civ1.wars = civ1.wars.filter(id => id !== civ2.id);
        civ2.wars = civ2.wars.filter(id => id !== civ1.id);

        this.setRelationshipValue(civ1.id, civ2.id, 0);

        this.history.push({
            type: 'peace',
            year,
            civ1: civ1.name,
            civ2: civ2.name
        });

        if (window.gameEvents) {
            window.gameEvents.addEvent({
                type: 'peace',
                year,
                civilization: civ1.name,
                description: `${civ1.name} made peace with ${civ2.name}`
            });
        }
    }

    proposeAlliance(civ1, civ2, year) {
        civ1.alliances.push(civ2.id);
        civ2.alliances.push(civ1.id);

        this.setRelationshipValue(civ1.id, civ2.id, 50);

        this.history.push({
            type: 'alliance',
            year,
            civ1: civ1.name,
            civ2: civ2.name
        });

        if (window.gameEvents) {
            window.gameEvents.addEvent({
                type: 'alliance',
                year,
                civilization: civ1.name,
                description: `${civ1.name} formed an alliance with ${civ2.name}`
            });
        }
    }

    establishTrade(civ1, civ2, year) {
        const rel1 = this.getRelationship(civ1.id, civ2.id);
        const rel2 = this.getRelationship(civ2.id, civ1.id);

        if (rel1) rel1.tradeActive = true;
        if (rel2) rel2.tradeActive = true;

        this.history.push({
            type: 'trade',
            year,
            civ1: civ1.name,
            civ2: civ2.name
        });

        if (window.gameEvents) {
            window.gameEvents.addEvent({
                type: 'trade',
                year,
                civilization: civ1.name,
                description: `${civ1.name} established trade with ${civ2.name}`
            });
        }
    }

    processTreaties(year) {
        // Process ongoing treaties
        for (const treaty of this.treaties) {
            if (year >= treaty.expires) {
                this.treaties = this.treaties.filter(t => t !== treaty);
            }
        }
    }

    // Helper methods
    getRelationshipKey(civ1Id, civ2Id) {
        return civ1Id < civ2Id ? `${civ1Id}-${civ2Id}` : `${civ2Id}-${civ1Id}`;
    }

    getRelationship(civ1Id, civ2Id) {
        const key = this.getRelationshipKey(civ1Id, civ2Id);
        return this.relationships.get(key);
    }

    setRelationship(civ1Id, civ2Id, data) {
        const key = this.getRelationshipKey(civ1Id, civ2Id);
        this.relationships.set(key, data);
    }

    setRelationshipValue(civ1Id, civ2Id, value) {
        const rel = this.getRelationship(civ1Id, civ2Id);
        if (rel) {
            rel.value = clamp(value, -100, 100);
        }
    }

    getRelationName(value) {
        if (value >= 75) return 'Allied';
        if (value >= 50) return 'Friendly';
        if (value >= 25) return 'Cordial';
        if (value >= -25) return 'Neutral';
        if (value >= -50) return 'Unfriendly';
        if (value >= -75) return 'Hostile';
        return 'At War';
    }

    serialize() {
        const rels = {};
        for (const [key, value] of this.relationships) {
            rels[key] = { ...value, memory: [...value.memory] };
        }

        return {
            relationships: rels,
            treaties: [...this.treaties],
            history: [...this.history]
        };
    }
}
