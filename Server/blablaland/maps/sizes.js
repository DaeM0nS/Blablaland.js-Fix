// Taille des cartes en pixels (mapWidth et mapHeight de leur map.js), quand elle differe de 950x425.
// maps : [carte] ou [premiere, derniere]
const sizes = [
    { size: [750, 425], maps: [[0], [3, 5], [7, 8], [10, 12], [14], [22, 24], [34, 42], [49, 50], [59, 60], [65, 66], [81, 82], [96], [130, 161], [195], [270, 295], [336, 338], [539], [802], [807, 809]] },
    { size: [1300, 425], maps: [[25]] },
    { size: [750, 1000], maps: [[56]] },
    { size: [3000, 1100], maps: [[97]] },
    { size: [1800, 1600], maps: [[200]] },
    { size: [600, 425], maps: [[296, 329]] },
    { size: [1900, 425], maps: [[470]] },
    { size: [2850, 425], maps: [[491, 496]] }
];

module.exports = (id) => {
    const found = sizes.find((group) => group.maps.some(([first, last = first]) => id >= first && id <= last));
    return found ? found.size : [950, 425];
};
