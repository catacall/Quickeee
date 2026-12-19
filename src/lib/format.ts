// indian rupee format 


const inrFormatter = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
});

export function formatINR(amount: number): string {
    return inrFormatter.format(Math.round(amount));
}

//Recomputing totals via one pure function guarantees your numbers match across /bag, /coupons, /checkout, and /success