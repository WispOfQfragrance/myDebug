// The module 'vscode' contains the VS Code extensibility API
// Import the module and reference it with the alias vscode in your code below
import * as vscode from 'vscode';
import * as path from 'path';

// This method is called when your extension is activated
// Your extension is activated the very first time the command is executed
export function activate(context: vscode.ExtensionContext) {

	// Use the console to output diagnostic information (console.log) and errors (console.error)
	// This line of code will only be executed once when your extension is activated
	console.log('Congratulations, your extension "mydebug" is now active!');

	// The command has been defined in the package.json file
	// Now provide the implementation of the command with registerCommand
	// The commandId parameter must match the command field in package.json
	const runCommand = vscode.commands.registerCommand('mydebug.run', () => {
		runCProgram(false);
	});

	// 创建状态栏按钮
	const compileButton = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Left);
	compileButton.text = "$(check) Compile";
	compileButton.command = "mydebug.compile";
	compileButton.tooltip = "Compile C/C++ Program";
	compileButton.show();

	const runButton = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Left);
	runButton.text = "$(play) Run";
	runButton.command = "mydebug.run";
	runButton.tooltip = "Run C/C++ Program";
	runButton.show();

	// 注册编译命令
	const compileCommand = vscode.commands.registerCommand('mydebug.compile', () => {
		runCProgram(false, true);
	});

	context.subscriptions.push(runCommand);
	context.subscriptions.push(compileCommand);
	context.subscriptions.push(compileButton);
	context.subscriptions.push(runButton);
}

function runCProgram(debug: boolean, compileOnly: boolean = false) {
	const editor = vscode.window.activeTextEditor;
	if (!editor) {
		vscode.window.showErrorMessage('No active editor');
		return;
	}

	const filePath = editor.document.uri.fsPath;
	const ext = path.extname(filePath);
	if (ext !== '.c' && ext !== '.cpp') {
		vscode.window.showErrorMessage('Active file is not a C/C++ file');
		return;
	}

	const outputPath = path.join(path.dirname(filePath), path.basename(filePath, ext) + '.exe');
	
	// 读取配置中的编译器路径
	const config = vscode.workspace.getConfiguration('mydebug');
	const gccPath = config.get<string>('gccPath', 'gcc');
	const gppPath = config.get<string>('gppPath', 'g++');
	
	// 编译命令（使用配置的编译器）
	const compiler = ext === '.c' ? gccPath : gppPath;
	const compileCommand = `${compiler} "${filePath}" -o "${outputPath}"`;
	
	// 获取或创建终端
	const terminal = getOrCreateTerminal();
	terminal.show();
	
	// 执行编译
	terminal.sendText(compileCommand);
	
	// 等待编译完成，然后执行后续操作
	setTimeout(() => {
		if (compileOnly) {
			vscode.window.showInformationMessage('Compilation completed! Check terminal for results.');
			return;
		}

		// 运行程序
		runProgram(outputPath);
	}, 2000); // 等待2秒，确保编译完成
}

// 查找或创建终端
function getOrCreateTerminal(): vscode.Terminal {
	// 查找已存在的终端
	const existingTerminal = vscode.window.terminals.find(t => t.name === 'C/C++ Program');
	if (existingTerminal) {
		return existingTerminal;
	}
	// 创建新终端
	return vscode.window.createTerminal('C/C++ Program');
}

function runProgram(exePath: string) {
	// 获取或创建终端
	const terminal = getOrCreateTerminal();
	terminal.show();
	// 去掉引号，直接执行
	terminal.sendText(exePath);
}

// This method is called when your extension is deactivated
export function deactivate() {}