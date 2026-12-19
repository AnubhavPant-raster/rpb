import { Injectable, signal, WritableSignal } from '@angular/core';
import { Router } from '@angular/router';

export interface ILayoutConf {
  navigationPos?: string;
  sidebarStyle?: string;
  dir?: string;
  layoutInTransition?: boolean;
  isMobile?: boolean;
  useBreadcrumb?: boolean;
  breadcrumb?: string;
  topbarFixed?: boolean;
}

interface ILayoutChangeOptions {
  duration?: number;
  transitionClass?: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class LayoutService {

  private _layoutConf: WritableSignal<ILayoutConf> = signal({
    navigationPos: 'side',
    sidebarStyle: 'full',
    topbarFixed: false
  });

  /** readonly signal for components */
  layoutConf = this._layoutConf.asReadonly();

  constructor(private router: Router) {}

  publishLayoutChange(
    lc: ILayoutConf,
    opt: ILayoutChangeOptions = {}
  ): void {
    const duration = opt.duration ?? 250;

    if (!opt.transitionClass) {
      this._layoutConf.update(conf => ({
        ...conf,
        ...lc
      }));
      return;
    }

    this._layoutConf.update(conf => ({
      ...conf,
      ...lc,
      layoutInTransition: true
    }));

    setTimeout(() => {
      this._layoutConf.update(conf => ({
        ...conf,
        layoutInTransition: false
      }));
    }, duration);
  }
}
