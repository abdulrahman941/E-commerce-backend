import bcrypt from "bcrypt"

export async function hash(plainText:string,salt=Number(process.env.salt)):Promise<string> {
    return await bcrypt.hash(plainText,salt)
}

export async function compare(plainText:string,hashData:string):Promise<boolean> {
    return await bcrypt.compare(plainText,hashData)
}