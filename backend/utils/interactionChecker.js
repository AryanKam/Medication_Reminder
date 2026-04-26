const INTERACTIONS = {
    aspirin: ["warfarin", "ibuprofen", "naproxen"],
    warfarin: ["aspirin", "ibuprofen", "clopidogrel"],
    metformin: ["cimetidine", "furosemide"],
    digoxin: ["furosemide", "amiodarone"],
    lisinopril: ["ibuprofen", "naproxen"],
};

const normalize = (name = "") => name.trim().toLowerCase();

const findInteractionWarnings = (existingMedicationNames = [], newMedicationName = "") => {
    const normalizedNew = normalize(newMedicationName);

    if (!normalizedNew) {
        return [];
    }

    const existingSet = new Set(existingMedicationNames.map(normalize).filter(Boolean));
    const warnings = [];

    const directMatches = INTERACTIONS[normalizedNew] || [];
    directMatches.forEach((candidate) => {
        if (existingSet.has(candidate)) {
            warnings.push(`${newMedicationName} may interact with ${candidate}. Please consult your doctor.`);
        }
    });

    Object.entries(INTERACTIONS).forEach(([medication, interactions]) => {
        if (!existingSet.has(medication)) {
            return;
        }

        if (interactions.includes(normalizedNew)) {
            warnings.push(`${medication} may interact with ${newMedicationName}. Please consult your doctor.`);
        }
    });

    return Array.from(new Set(warnings));
};

module.exports = {
    findInteractionWarnings,
};
