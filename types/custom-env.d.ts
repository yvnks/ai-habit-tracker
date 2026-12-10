declare module 'custom-env' {
  /** Environment name passed to `env()`, e.g. loads `.env.test`. */
  export type EnvironmentName =
    | 'dev'
    | 'development'
    | 'test'
    | 'prod'
    | 'production'
    | (string & {})

  export interface CustomEnvConfig {
    dir?: string | null
    envname?: EnvironmentName | boolean
    defaultEnvFallback?: boolean
  }

  export interface DotEnvConfig {
    path?: string | false | null
    encoding?: string | null
  }

  export interface CustomEnv {
    /**
     * Load the `.env` file for `environment` into `process.env`.
     *
     * @param environment Env name (`'dev'`, `'test'`, ...), or `true` to
     *   derive it from `NODE_ENV`. Defaults to `true` when omitted.
     * @param dir Directory containing the env file. Defaults to `process.cwd()`.
     * @param useNodeEnv When `true`, overrides `environment` with `NODE_ENV`.
     * @param defaultEnvFallback When `false`, don't fall back to `.env`
     *   if no file matches `environment`.
     */
    env(
      environment?: EnvironmentName | boolean,
      dir?: string | null,
      useNodeEnv?: boolean,
      defaultEnvFallback?: boolean,
    ): CustomEnv
    /** Merge `config` into the underlying dotenv config. Chainable. */
    dotenvConfig(config?: DotEnvConfig): CustomEnv
    /** Merge `config` into the custom-env config. Chainable. */
    config(config?: CustomEnvConfig): CustomEnv
  }

  export function env(
    environment?: EnvironmentName | boolean,
    dir?: string | null,
    useNodeEnv?: boolean,
    defaultEnvFallback?: boolean,
  ): CustomEnv

  export function dotenvConfig(config?: DotEnvConfig): CustomEnv

  export function config(config?: CustomEnvConfig): CustomEnv
}
