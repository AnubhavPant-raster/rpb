import {
  Injectable,
  Renderer2,
  RendererFactory2,
  inject,
  OnDestroy
} from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { Subject } from 'rxjs';
import tinycolor from 'tinycolor2';
import { OverlayContainer } from '@angular/cdk/overlay';
import { MatSnackBar } from '@angular/material/snack-bar';

import { HttpCoreApiService } from '../services/http-core-api.service';
import { AuthService } from '../services/auth.service';
import { Users } from '../models/users';
import { environment } from '../../environments/environment';
import {
  showErrorMessage,
  updateUserDetailsWithoutDate
} from '../utils/raster-utils';

/* ===================== INTERFACES ===================== */

interface ThemePayload {
  mainColors: {
    primaryColor: string;
    accentColor: string;
    warnColor: string;
  };
}

export interface ColorConfig {
  colorVariant: string;
  colorHexValue: string;
  shouldHaveDarkContrast: boolean;
}

/* ===================== SERVICE ===================== */

@Injectable({ providedIn: 'root' })
export class ThemeService implements OnDestroy {

  private static readonly THEME_VAR_PREFIX = '--theme';

  /* ===================== DEPENDENCIES ===================== */

  private document = inject(DOCUMENT);
  private snackBar = inject(MatSnackBar);
  private authService = inject(AuthService);
  private coreApiService = inject(HttpCoreApiService);
  private overlayContainer = inject(OverlayContainer);
  private rendererFactory = inject(RendererFactory2);

  /* ===================== RENDERER ===================== */

  private renderer: Renderer2 =
    this.rendererFactory.createRenderer(null, null);

  /* ===================== STATE ===================== */

  public baseThemeHexCode = '#215ba8';

  public currentTheme$ = new Subject<ThemePayload>();

  private updateUserUrl = `${environment.baseUrl}update-users`;

  /* ===================== INIT ===================== */

  constructor() {
    this.overlayContainer
      .getContainerElement()
      .classList.add('custom-indigo');

    this.initializeThemeColor();
  }

  ngOnDestroy(): void {
    this.currentTheme$.complete();
  }

  /* ===================== PUBLIC API ===================== */

  initializeThemeColor(): void {
    this.currentTheme$.subscribe(theme =>
      this.setupMainPalettes(theme)
    );

    const stored = localStorage.getItem('themeColor');
    this.applyDefaultTheme(stored ?? undefined);
  }

  applyDefaultTheme(hex?: string): void {
    const color = hex ?? this.baseThemeHexCode;

    this.currentTheme$.next({
      mainColors: {
        primaryColor: color,
        accentColor: color,
        warnColor: '#f44336'
      }
    });
  }

  updateThemeForUser(hexCode: string): void {
    const user = new Users();
    user.id = Number(this.authService.getUserId());
    user.themeColor = hexCode;

    this.coreApiService.update(
      this.updateUserUrl,
      updateUserDetailsWithoutDate(user),
      (res: Users) => {
        localStorage.setItem('themeColor', res.themeColor);
        this.applyDefaultTheme(res.themeColor);
      },
      err => showErrorMessage(this.snackBar, err)
    );
  }

  applyDarkOrLightTheme(isLight: boolean): void {
    const body = this.document.body;
    isLight
      ? body.classList.remove('dark')
      : body.classList.add('dark');
  }

  /* ===================== INTERNAL ===================== */

  private setupMainPalettes(theme: ThemePayload): void {
    Object.keys(theme.mainColors).forEach(key => {
      const baseColor = theme.mainColors[key as keyof ThemePayload['mainColors']];
      const cssBase = this.cssVar(this.camelToKebab(key));

      const palette = this.generatePalette(baseColor);
      palette.forEach(p => {
        this.setCssVar(`${cssBase}-${p.colorVariant}`, p.colorHexValue);
        this.setCssVar(
          `${cssBase}-contrast-${p.colorVariant}`,
          p.shouldHaveDarkContrast
            ? 'rgba(0,0,0,0.87)'
            : '#fff'
        );
      });
    });
  }

  private generatePalette(hex: string): ColorConfig[] {
    const baseLight = tinycolor('#ffffff');
    const baseDark = tinycolor(hex).darken(30);
    const triad = tinycolor(hex).tetrad();

    return [
      this.mapColor(tinycolor.mix(baseLight, hex, 10), '50'),
      this.mapColor(tinycolor.mix(baseLight, hex, 50), '200'),
      this.mapColor(tinycolor(hex), '500'),
      this.mapColor(tinycolor.mix(baseDark, hex, 70), '700'),
      this.mapColor(tinycolor.mix(baseDark, triad[3], 80), 'A400')
    ];
  }

  private mapColor(
    color: any,   // ✔ safest typing for tinycolor in Angular 20
    variant: string
  ): ColorConfig {
    return {
      colorVariant: variant,
      colorHexValue: color.toHexString(),
      shouldHaveDarkContrast: color.isLight()
    };
  }

  private setCssVar(name: string, value: string): void {
    this.renderer.addClass(this.document.body, 'custom-indigo');
    this.document.documentElement.style.setProperty(name, value);
  }

  private cssVar(key: string): string {
    return `${ThemeService.THEME_VAR_PREFIX}-${key}`;
  }

  private camelToKebab(value: string): string {
    return value
      .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
      .toLowerCase();
  }
}
