declare interface Buffer {
  readonly length: number;
  toString(encoding?: string): string;
}

declare var Buffer: {
  from(input: string | Buffer | Uint8Array, encoding?: string): Buffer;
  concat(list: ReadonlyArray<Buffer>): Buffer;
};

declare var process: {
  env: Record<string, string | undefined>;
};

declare module 'node:crypto' {
  export function randomBytes(size: number): Buffer;
  export function scryptSync(password: string, salt: string, keylen: number): Buffer;
  export function timingSafeEqual(a: Buffer, b: Buffer): boolean;
  export function createHmac(
    algorithm: string,
    key: string
  ): {
    update(data: string): {
      digest(): Buffer;
    };
  };
}

declare module 'node:net' {
  export interface AddressInfo {
    port: number;
    address: string;
    family: string;
  }
}

declare module 'node:http' {
  namespace http {
    export interface IncomingMessage {
      method?: string;
      url?: string;
      headers: Record<string, string | string[] | undefined>;
      on(event: 'data', listener: (chunk: Buffer) => void): void;
      on(event: 'end', listener: () => void): void;
      on(event: 'error', listener: (err: Error) => void): void;
    }

    export interface ServerResponse {
      setHeader(name: string, value: string): void;
      writeHead(statusCode: number): void;
      end(data?: string): void;
    }

    export interface Server {
      listen(port?: number, host?: string, cb?: () => void): Server;
      close(cb?: () => void): Server;
      address(): string | { port: number; address: string; family?: string } | null;
    }

    export function createServer(
      listener: (req: IncomingMessage, res: ServerResponse) => void | Promise<void>
    ): Server;
  }

  export default http;
}
