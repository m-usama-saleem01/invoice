const generateQuoteNumber = () => {
    const datePart = new Date().toISOString().slice(0, 10).replaceAll('-', '');
    const randomPart = Math.floor(1000 + Math.random() * 9000);

    return `Q-${datePart}-${randomPart}`;
};

const generateInvoiceNumber = () => {
    const datePart = new Date().toISOString().slice(0, 10).replaceAll('-', '');
    const randomPart = Math.floor(1000 + Math.random() * 9000);

    return `INV-${datePart}-${randomPart}`;
};

module.exports = {
    generateQuoteNumber,
    generateInvoiceNumber,
};