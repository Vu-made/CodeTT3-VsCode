import { registerInitProject} from "./command/register.InitProject";
import { registerLinkProblem } from "./command/register.LinkProblem";
import { registerSubmit } from "./command/register.SubmitCode";
import { registerRunCode } from "./command/register.RunCode";
import { registerRunCodeWithFile } from "./command/register.RunCodeWithFile";
import { registerAddProblems } from "./command/register.AddProblems";
// import { registerAutoOpen } from "./core/register.AutoOpen";


export function activate( context : any ){
	// auto open input and output when open a problem file
	// registerAutoOpen(context);
	registerInitProject(context);
	registerAddProblems(context);

	registerLinkProblem(context);
	registerSubmit(context);

	// run code with file input or standard input
	registerRunCode(context);
	registerRunCodeWithFile(context);

}