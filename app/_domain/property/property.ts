import { 
    Coordinate,
    Vault,
    Result
} from "../game";
export abstract class Property {
    protected _id:string ;
    protected owner: string | null = null;
    protected propertyValue: number;
    protected propertyLocation: Coordinate; // Assuming a property can have multiple coordinates (like a building with multiple rooms)
    protected vault:Vault | null = null;

    constructor(propertyValue: number, propertyLocation: Coordinate) {
        this._id = Math.random().toString(36).slice(11, 20);// Generate a random unique ID for the property. Size 9 to ensure uniqueness
        //FOR NOW 

        this.propertyValue = propertyValue;
        this.propertyLocation = propertyLocation;
    }
    
    abstract changeOwnership(newOwner: string): Result;
    abstract updatePropertyValue(newValue: number): void;

}