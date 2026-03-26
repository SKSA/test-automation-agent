import chalk from 'chalk';

export enum LogLevel {
  INFO = 'INFO',
  SUCCESS = 'SUCCESS',
  WARNING = 'WARNING',
  ERROR = 'ERROR',
  DEBUG = 'DEBUG',
}

export class Logger {
  private static formatMessage(level: LogLevel, message: string): string {
    const timestamp = new Date().toISOString();
    return `[${timestamp}] [${level}] ${message}`;
  }

  static info(message: string): void {
    console.log(chalk.blue(this.formatMessage(LogLevel.INFO, message)));
  }

  static success(message: string): void {
    console.log(chalk.green(this.formatMessage(LogLevel.SUCCESS, message)));
  }

  static warning(message: string): void {
    console.log(chalk.yellow(this.formatMessage(LogLevel.WARNING, message)));
  }

  static error(message: string, error?: Error): void {
    console.error(chalk.red(this.formatMessage(LogLevel.ERROR, message)));
    if (error) {
      console.error(chalk.red(error.stack || error.message));
    }
  }

  static debug(message: string): void {
    if (process.env.DEBUG) {
      console.log(chalk.gray(this.formatMessage(LogLevel.DEBUG, message)));
    }
  }
}
