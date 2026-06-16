import { Player } from "../player/player";
import { Alliance } from "../alliance/alliance";
import { Property } from "../property/property";
import { Result } from "../game";
export abstract class Guard extends Player{
    protected employedBy:Player | Alliance;
    protected deployedIn:Number[][]=[]; 

    constructor(guardName: string, employedBy: Player | Alliance) {
        super(guardName, 0); // Guards start with a balance of 0
        this.employedBy = employedBy;
        this.deployedIn = [];
    }

    abstract watchProperty(property: Property): void;
    abstract defendAgainstTheft(attacker: Player, property: Property): Result;
    abstract negotiateWithAttacker(attacker: Player, property: Property): Result;

}