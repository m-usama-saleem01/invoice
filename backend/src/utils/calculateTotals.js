const calculateLineItem = (item) => {
    const quantity = Number(item.quantity || 0);
    const unitPrice = Number(item.unit_price || 0);
    const taxRate = Number(item.tax_rate || 0);

    const beforeTax = quantity * unitPrice;
    const taxAmount = beforeTax * (taxRate / 100);
    const lineTotal = beforeTax + taxAmount;

    return {
        tax_amount: taxAmount,
        line_total: lineTotal,
    };
};

const calculateDocumentTotals = (items, discount = 0) => {
    let subtotal = 0;
    let taxTotal = 0;

    const calculatedItems = items.map((item) => {
        const calculated = calculateLineItem(item);

        subtotal += Number(item.quantity || 0) * Number(item.unit_price || 0);
        taxTotal += calculated.tax_amount;

        return {
            ...item,
            tax_amount: calculated.tax_amount,
            line_total: calculated.line_total,
        };
    });

    const finalDiscount = Number(discount || 0);
    const grandTotal = subtotal + taxTotal - finalDiscount;

    return {
        calculatedItems,
        subtotal,
        tax_total: taxTotal,
        discount: finalDiscount,
        grand_total: grandTotal,
    };
};

module.exports = {
    calculateDocumentTotals,
};