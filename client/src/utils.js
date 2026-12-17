
// Format prices to two decimal places
export function formatPrice(amount) {
    return "GH₵ " + Number(amount).toFixed(2);
}

// Calculate basket total using price multiplied by yards
export function basketTotal(basket) {
    return basket.reduce(
        (sum, line) => sum + Number(line.fabric.price) * line.yards,
        0
    );
}

// Search fabric names, ignoring capitals and extra spaces
export function filterFabric(list, text) {
    const searchText = text.trim().toLowerCase();

    return list.filter((fabric) =>
        fabric.name.toLowerCase().includes(searchText)
    );
}
