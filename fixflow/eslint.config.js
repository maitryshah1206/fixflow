import ts from "typescript-eslint";
export default ts.config(
  { ignores: ["**/dist/**", "test-results/**"] },
  ...ts.configs.recommended,
);
