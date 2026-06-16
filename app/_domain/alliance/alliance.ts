import { Player } from "../player/player";
export abstract class  Alliance{
    protected _id:string;
    protected allianceName: string;
    protected allianceMembers: Player[] = [];
    protected allianceBalance: number = 0;
    protected allianceProperties: number[] | null = null;

    constructor(allianceName: string) {
        this._id = Math.random().toString(36).slice(10, 20);// Generate a random unique ID for the alliance. Size 10 to ensure uniqueness
        //FOR NOW

        this.allianceName = allianceName;
    }
}