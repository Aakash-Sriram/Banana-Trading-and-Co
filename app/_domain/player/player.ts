import { Alliance } from "../alliance/alliance";
import { Property } from "../property/property";
import { Result, Transaction, Vault, Coordinate } from "../game";
export abstract class Player {
    protected _id:string;
    protected name: string;
    protected balance: number = 0;
    protected ownedProperties: number[] | null = null;

    protected alliance: Alliance | null = null;//Alliance is optional, a player may or may not be part of an alliance

    protected transactionHistory: Map<string, Transaction> = new Map();// Transcation history is stored 
    // as a Map with transaction ID as the key and Transaction object as the value

    constructor(name: string, balance: number) {

        this._id = Math.random().toString(36).slice(10, 17); // Generate a random unique ID for the player . Size 7 to ensure uniqueness
        //FOR NOW
        
        this.name = name;
        this.balance = balance;
    }

    protected abstract purchaseProperty(property: Property): Result;
    protected abstract paySalary(player:Player,amount: number): Result;
}
