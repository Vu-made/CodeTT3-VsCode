import registerInitProject from "./core/register.InitProject";
import { registerLinkProblem } from "./core/register.LinkProblem";
import { registerSubmit } from "./core/register.SubmitCode";
import { registerRunCode } from "./core/register.RunCode";


export function activate( context : any ){
	registerLinkProblem(context);
	registerInitProject(context);
	registerSubmit(context);
	registerRunCode(context);
}