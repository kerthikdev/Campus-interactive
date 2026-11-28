import { useScriptingStage } from './_scripting-stage.js';
import { walkthrough } from './_walkthrough.js';

const create = `printf '%s\\n' '#!/usr/bin/env bash' 'printf "%s\\n" "Start"' 'printf "%s\\n" "Done"' > hello.sh`;
const read = `printf '%s\\n' 'Alex Rivera' | (IFS= read -r name; printf '%s\\n' "$name")`;
const substitution = `label=$(printf '%s' ready); printf '%s\\n' "$label"`;
const condition = `if test "$count" -gt 0; then printf '%s\\n' ready; else printf '%s\\n' empty; fi`;
const forLoop = `for item in alpha beta; do printf '%s\\n' "$item"; done`;
const whileLoop = `n=1; while (( n < 3 )); do printf '%s\\n' "$n"; ((n+=1)); done`;
const functionDemo = `report() { printf '%s: %s\\n' "$1" "$2"; return 0; }`;
const recap = `report() { printf '%s: %s\\n' "$1" "$2"; }; status=$(printf '%s' ready); if [[ -n "$status" ]]; then for item in alpha beta; do report "$item" "$status"; done; fi`;

export const scripting = useScriptingStage(walkthrough('scripting', 'Read, branch, repeat and verify a Bash script from input through exit status.', [
  ['rows', 'The shebang selects the interpreter when the script is run directly. It must be the first line.', 'chmod +x permits direct execution. Invoking bash explicitly does not require that bit.', [
    ['Write', 'Create the script with the shebang on its first line.', [['hello.sh', 'Script file'], ['Shebang', '/usr/bin/env bash']], create],
    ['Permission', 'Set the execute permission before running the file directly.', [['hello.sh', 'Script file'], ['Execute bit', 'Enabled', 'good']], 'chmod +x hello.sh'],
    ['Start', 'The system uses the shebang to locate Bash and starts executing the script.', [['Interpreter', 'Bash'], ['Line 2', 'Print Start']], './hello.sh'],
    ['Next line', 'Bash proceeds to the second printf after the first completes.', [['Line 2', 'Start'], ['Line 3', 'Done']]],
    ['Verify', 'The terminal prints the two lines in script order.', [['Start', 'First line'], ['Done', 'Second line', 'good']], './hello.sh', 'Start\nDone'],
  ]],
  ['grid', 'Assignment stores a value under a name without spaces around the equals sign. Quote expansions to preserve whitespace.', 'Use read -r for literal backslashes. Command substitution captures stdout and strips trailing newlines.', [
    ['Slot', 'Create a variable slot named name.', [['name', 'Named variable']], 'name=Alex'],
    ['Fill', 'The expansion retrieves the value from the variable.', [['name', 'Alex'], ['Expansion', '$name']], `name=Alex; printf '%s\\n' "$name"`, 'Alex'],
    ['Read', 'Read one input line with spaces into a variable.', [['Input', 'Alex Rivera'], ['name', 'Alex Rivera', 'good']], read, 'Alex Rivera'],
    ['Substitute', 'Run the inner printf and place its stdout in label.', [['Command', 'printf'], ['Captured stdout', 'ready'], ['label', 'ready']], substitution, 'ready'],
    ['Verify', 'Printing the expanded label shows the captured value.', [['label', 'ready'], ['Terminal', 'ready', 'good']], substitution, 'ready'],
  ]],
  ['branch', 'An if statement branches on exit status. A test returns zero when its predicate is true and nonzero when it is false.', 'Use an integer for numeric comparisons. A false test is a branch decision, not inherently an error.', [
    ['Decision', 'Check whether count is greater than zero.', [['test', 'count > 0']]],
    ['True', 'With count set to 2, the test succeeds and the first branch runs.', [['Status 0', 'Condition true'], ['Then', 'ready', 'good'], ['Else', 'Skipped']], 'count=2; ' + condition, 'ready', 'select-then'],
    ['False', 'With count set to 0, the test is false and execution takes else.', [['Status 1', 'Condition false'], ['Then', 'Skipped'], ['Else', 'empty', 'good']], 'count=0; ' + condition, 'empty'],
    ['Bash test', 'A nonempty-string test in double brackets succeeds for ready.', [['[[ -n … ]]', 'Check nonempty'], ['Status 0', 'True', 'good']], '[[ -n ready ]]; printf "%s\\n" "$?"', '0'],
    ['Verify', 'Read the test’s status immediately, before another command replaces it.', [['Last status', '$?'], ['False test', '1']], 'test 0 -gt 0; printf "%s\\n" "$?"', '1'],
  ]],
  ['trail', 'A for loop iterates over a known list. A while loop reevaluates its condition before each iteration.', 'Check that each while iteration advances toward a false condition.', [
    ['List', 'The for loop starts with two ordered items.', [['List', 'alpha, beta']], forLoop],
    ['First', 'The cursor selects alpha and the loop body prints it.', [['alpha', 'Print'], ['beta', 'Waiting']], null, null, 'select-first'],
    ['Second', 'The cursor advances to beta and the second iteration prints it.', [['alpha', 'Printed'], ['beta', 'Print', 'good']], forLoop, 'alpha\nbeta'],
    ['While', 'The condition n < 3 is true for n=1 and n=2, so both values print.', [['n = 1', 'Test true'], ['n = 2', 'Test true']], whileLoop, '1\n2'],
    ['Stop', 'When n becomes 3 the condition is false and the body is skipped.', [['n = 1', 'Printed'], ['n = 2', 'Printed'], ['n = 3', 'Stop']]],
  ]],
  ['lanes', 'Function arguments become positional parameters within the function. Quote them when reading them back.', 'return sets the function’s exit status. Text results go to stdout.', [
    ['Define', 'Define report and its two positional parameters.', [['report()', 'Function definition']], functionDemo],
    ['Call', 'Pass alpha into parameter $1.', [['Argument 1', 'alpha'], ['$1', 'alpha']]],
    ['Arguments', 'Pass ready into $2 and print both arguments in the function.', [['$1', 'alpha'], ['$2', 'ready'], ['Stdout', 'alpha: ready']], functionDemo + '\nreport alpha ready', 'alpha: ready'],
    ['Return', 'The return command sets the function’s exit status to zero.', [['report()', 'Completed'], ['Exit status', '0', 'good']]],
    ['Verify', 'Capture $? immediately after the function call.', [['Output', 'alpha: ready'], ['Exit status', '0', 'good']], functionDemo + '\nreport alpha ready; printf "%s\\n" "$?"', 'alpha: ready\n0'],
  ]],
  ['stack', 'Double quotes prevent word splitting and pathname expansion for this variable. Bash options affect different failure modes.', 'Read errexit exceptions carefully. Use ShellCheck to detect common mistakes, then test behavior in Bash.', [
    ['Unquoted', 'An unquoted expansion of this value splits it into two arguments.', [['Unquoted value', 'two words'], ['Arguments', 'two | words', 'warn']], `name='two words'; printf '<%s>\\n' $name`, '<two>\n<words>'],
    ['Quoted', 'The quoted expansion preserves the space inside one argument.', [['Quoted value', 'two words'], ['One argument', 'two words', 'good']], `name='two words'; printf '<%s>\\n' "$name"`, '<two words>'],
    ['errexit', 'With -e, a plain false exits the child shell before printf executes.', [['set -e', 'Plain failure'], ['Next command', 'Skipped'], ['Exit status', '1', 'warn']], `bash -ec 'false; printf "%s\\n" reached'; printf 'status=%s\\n' "$?"`, 'status=1'],
    ['Exception', 'A false condition used by if does not trigger -e. The else branch runs.', [['if false', 'Test exception'], ['Else', 'handled', 'good']], `bash -ec 'if false; then :; else printf "%s\\n" handled; fi'`, 'handled'],
    ['nounset', 'With -u, expanding an unset variable makes this noninteractive shell exit.', [['set -u', 'Unset expansion'], ['Child shell', 'Stops']], `bash -uc 'unset missing; printf "%s\\n" "$missing"'`],
    ['pipefail', 'pipefail changes the pipeline status. Combine it with -e if this unhandled failure should stop the script.', [['false | true', 'Default status 0'], ['With pipefail', 'Status 1', 'warn']], `bash -c 'false | true; printf "%s\\n" "$?"; set -o pipefail; false | true; printf "%s\\n" "$?"'`, '0\n1'],
    ['ShellCheck', 'ShellCheck flags an unquoted expansion as SC2086. Add double quotes around the expansion.', [['Problem line', 'printf … $name'], ['SC2086', 'Quote the expansion', 'warn']], `printf '%s\\n' '#!/usr/bin/env bash' "name='two words'" 'printf "<%s>\\n" $name' > unquoted.sh\nshellcheck unquoted.sh`],
  ]],
  ['grid', 'Use named variables for input, a condition to decide whether to proceed and a loop to process the list.', 'Verify the output and check the exit status so callers can distinguish success from failure.', [
    ['Input', 'Capture the ready value from command output.', [['Input', 'ready'], ['Variable', 'status']],
    ],
    ['Decide', 'Check that the captured status is nonempty.', [['status', 'ready'], ['Condition', 'True', 'good']]],
    ['Process', 'Call report once for alpha and once for beta.', [['Item 1', 'alpha'], ['Item 2', 'beta'], ['Function', 'report']],
    ],
    ['Result', 'The script prints one result per item in list order.', [['Input', 'ready'], ['Output', 'alpha, beta', 'good']], recap, 'alpha: ready\nbeta: ready'],
  ]],
]));
