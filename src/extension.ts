import registerInitProject from "./core/register.InitProject";
import { registerLinkProblem } from "./core/register.LinkProblem";
import { registerSubmit } from "./core/register.SubmitCode";
import { registerRunCode } from "./core/register.RunCode";
import { registerRunCodeWithFile } from "./core/register.RunCodeWithFile";
import { registerAutoOpen } from "./core/register.AutoOpen";


export function activate( context : any ){
	// auto open input and output when open a problem file
	// registerAutoOpen(context);

	registerLinkProblem(context);
	registerInitProject(context);
	registerSubmit(context);

	// run code with file input or standard input
	registerRunCode(context);
	registerRunCodeWithFile(context);

}