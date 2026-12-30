import bcrypt from "bcrypt";

const passwords = [
    "Rahul@12345",
    "Priya@12345",
    "Amit@12345",
    "Sneha@12345",
    "Karan@12345"
];

for (const password of passwords) {
    const hashedPassword = await bcrypt.hash(password, 12);
    console.log(`${password}: ${hashedPassword}`);
}