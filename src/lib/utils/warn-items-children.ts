
export function warnItemsChildrenConflict(component: string): void {
  console.error(
    `[haze-ui] ${component}: \`items\` and compound \`children\` are mutually exclusive — rendering \`items\` and ignoring \`children\`.`
  );
}
