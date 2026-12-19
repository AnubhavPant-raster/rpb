import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

@Injectable({
    providedIn:'root'
})
export class GettersService {

    public componentName = new Subject();
    public moduleName = new Subject();
    constructor() { }

    public obj: any;

    public get getObject() {
        return this.obj;
    }

    public set setObject(selectedObj: any) {
        this.obj = selectedObj;
    }

}