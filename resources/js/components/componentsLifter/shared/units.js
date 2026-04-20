export function getUnits() {
    return (
        window.__LIFTER_UNITS || {
            unidad_peso: 'kg',
            unidad_distancia: 'km',
            unidad_medida: 'cm',
        }
    );
}

export function weightLabel(units = getUnits()) {
    return units.unidad_peso === 'lbs' ? 'lbs' : 'kg';
}

export function convertWeightFromKg(value, units = getUnits()) {
    const num = Number(value || 0);

    if (units.unidad_peso === 'lbs') {
        return num * 2.20462;
    }

    return num;
}

export function formatWeightFromKg(value, units = getUnits(), digits = 1) {
    const converted = convertWeightFromKg(value, units);
    return `${converted.toFixed(digits)} ${weightLabel(units)}`;
}
