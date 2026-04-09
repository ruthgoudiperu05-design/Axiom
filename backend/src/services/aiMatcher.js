const Certificate = require('../models/Certificate');

// Simple Levenshtein distance for string similarity
const levenshteinDistance = (s1, s2) => {
    if (s1.length === 0) return s2.length;
    if (s2.length === 0) return s1.length;
    
    let matrix = [];
    for (let i = 0; i <= s2.length; i++) matrix[i] = [i];
    for (let j = 0; j <= s1.length; j++) matrix[0][j] = j;

    for (let i = 1; i <= s2.length; i++) {
        for (let j = 1; j <= s1.length; j++) {
            if (s2.charAt(i - 1) === s1.charAt(j - 1)) {
                matrix[i][j] = matrix[i - 1][j - 1];
            } else {
                matrix[i][j] = Math.min(matrix[i - 1][j - 1] + 1, Math.min(matrix[i][j - 1] + 1, matrix[i - 1][j] + 1));
            }
        }
    }
    return matrix[s2.length][s1.length];
};

const similarityPercentage = (s1, s2) => {
    s1 = s1.toLowerCase().trim();
    s2 = s2.toLowerCase().trim();
    let longer = s1.length > s2.length ? s1 : s2;
    let shorter = s1.length > s2.length ? s2 : s1;
    let longerLength = longer.length;
    if (longerLength === 0) return 100;
    return ((longerLength - levenshteinDistance(longer, shorter)) / parseFloat(longerLength)) * 100;
};

// Check DB for similar certificates to flag
const detectPotentialDuplicates = async (studentName, course) => {
    // Basic text search first to gather candidates
    const candidates = await Certificate.find(
        { $text: { $search: `"${studentName}" "${course}"` } }
    ).limit(10);
    
    let highestSimilarity = 0;
    let flagged = false;

    candidates.forEach(cert => {
        let nameSim = similarityPercentage(cert.studentName, studentName);
        let courseSim = similarityPercentage(cert.course, course);
        
        let overallSim = (nameSim + courseSim) / 2;
        if (overallSim > highestSimilarity) highestSimilarity = overallSim;
    });

    // Flag if similarity is > 85%
    if (highestSimilarity > 85) {
        flagged = true;
    }

    return { flagged, highestSimilarity };
};

module.exports = { detectPotentialDuplicates };
