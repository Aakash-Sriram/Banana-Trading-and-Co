import { Player } from "./player/player";
import { Alliance } from "./alliance/alliance";
import { Property } from "./property/property";
import { Guard } from "./Roles/roles";
export abstract class Game {
    protected players: Player[] = [];
    protected alliances: Alliance[] = [];
    protected properties: Property[] = [];
    protected guards: Guard[] = [];
    protected moneyInCirculation: number = 0;
    protected Season: number = 0;
    protected moneyValue: number = 1; // Initial value of money, can be adjusted based on game dynamics

    abstract addPlayer(player: Player): void;
    abstract createAlliance(alliance: Alliance): void;
    abstract addProperty(property: Property): void;
    abstract startSeason(): void;
    abstract endSeason(): void;
    abstract inflateMoney(amount: number): void;
    abstract deflateMoney(amount: number): void;
}

// =================================
// Events
// =================================

export enum Result{
    Successful,
    Failed
}
export type Transaction ={
    from: string;
    to: string;
    amount: number;
    transactionType: 'steal' | 'propertyPurchase' | 'salaryPayment' ;
}
export type Vault = {
    ownerId:string;
    money: number;
    totalCapacity: number;
    pincode: number;
}
export type Coordinate = {
    x: number;
    y: number;
}

export enum PlayerEvents{
    PropertyPurchased,
    SalaryPaid,
    StealAttempt,
    AllianceJoined,
    AllianceLeft,
    PropertySold
}