declare module "next" {
  export type Metadata = Record<string, unknown>;
  export type NextConfig = Record<string, unknown>;
}

declare module "next/server" {
  export class NextRequest extends Request {}
  export class NextResponse extends Response {
    static json(body: unknown, init?: ResponseInit): NextResponse;
  }
}

declare module "next/server.js" {
  export class NextRequest extends Request {}
  export class NextResponse extends Response {
    static json(body: unknown, init?: ResponseInit): NextResponse;
  }
}

declare module "next/font/google" {
  type FontResult = {
    className: string;
    variable: string;
  };

  export function Geist(options: Record<string, unknown>): FontResult;
  export function Geist_Mono(options: Record<string, unknown>): FontResult;
}

declare module "next/dist/lib/metadata/types/metadata-interface.js" {
  export type Metadata = Record<string, unknown>;
  export type ResolvingMetadata = Promise<Metadata>;
  export type Viewport = Record<string, unknown>;
  export type ResolvingViewport = Promise<Viewport>;
}

declare module "next/types.js" {
  export type Metadata = Record<string, unknown>;
  export type ResolvingMetadata = Promise<Metadata>;
  export type Viewport = Record<string, unknown>;
  export type ResolvingViewport = Promise<Viewport>;
  export type RouteHandlerConfig<Route extends string = string> = {
    GET?: (request: Request, context: { params: Promise<Record<string, string>> }) => unknown;
    POST?: (request: Request, context: { params: Promise<Record<string, string>> }) => unknown;
    OPTIONS?: (request: Request, context: { params: Promise<Record<string, string>> }) => unknown;
  };
}
