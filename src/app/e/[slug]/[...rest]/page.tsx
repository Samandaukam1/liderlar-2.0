import { notFound } from "next/navigation";

/** Noma'lum manzil Liderlar.uz emas, tashkilotning o'z 404 sahifasini ochadi. */
export function generateStaticParams() { return []; }
export default function Unknown() { notFound(); }
