# Linux Administration Masterclass — Module 25: Text Processing

Beginner → Intermediate → Advanced → Production DevOps / Cloud / SRE

**Text processing** is the ability to search, filter, extract, transform, validate, summarize, and analyze information using Linux commands and scripts.

For DevOps Engineers, this is an essential skill because Linux systems continuously generate textual information through logs, configuration files, command outputs, reports, and automation pipelines.

Consider a production server generating 2 million Nginx access log entries daily. Your manager asks:

> "Between 10 AM and 11 AM, which IP addresses generated the most HTTP 500 errors, and how many requests did they make?"

You should be able to investigate using tools such as `grep`, `awk`, `sort`, `uniq`, and appropriate log queries—without manually opening every log entry.

By completing Module 25, you will learn to build reliable, efficient text-processing pipelines that solve real Linux administration problems.

## Module 25 syllabus

| Section | Topic                        | Practical outcome                    |
| ------- | ---------------------------- | ------------------------------------ |
| 1       | Text processing fundamentals | Understand streams, files, encodings |
| 2       | Viewing files                | `cat`, `less`, `head`, `tail`        |
| 3       | Searching text               | `grep`, `egrep`, `fgrep` concepts    |
| 4       | Regular expressions          | Match patterns precisely             |
| 5       | Text transformation          | `sed`                                |
| 6       | Field processing             | `awk`                                |
| 7       | Extracting columns           | `cut`                                |
| 8       | Sorting and counting         | `sort`, `uniq`, `wc`                 |
| 9       | Character operations         | `tr`, `paste`, `join`                |
| 10      | Finding files                | `find`, `xargs`                      |
| 11      | Pipelines and redirection    | Connect Linux commands               |
| 12      | Structured data              | CSV, JSON, `jq`                      |
| 13      | Log analysis                 | Investigate production incidents     |
| 14      | Automation                   | Create reusable reports              |
| 15      | Performance and security     | Process large data safely            |
| 16      | Troubleshooting and labs     | Solve practical problems             |
| 17      | Interview preparation        | Demonstrate job-ready knowledge      |

## 1. What is text processing?

Linux follows a powerful design philosophy: many programs read input, perform one task, and write output.

Programs can be combined into pipelines to solve more complex problems.

For example:

```
grep "ERROR" application.log | wc -l
```

This performs two operations:

1. `grep` selects lines containing `ERROR`.
2. `wc -l` counts the matching lines.

### 1.1 How Linux text processing works

```
Source
  |
  +-- Log file
  +-- Configuration file
  +-- Linux command output
  +-- API response
  |
  v
Read input
  |
  v
Filter unwanted records
  |
  v
Extract required fields
  |
  v
Transform and aggregate
  |
  v
Result
  |
  +-- Terminal output
  +-- Report file
  +-- Monitoring metric
  +-- Automated decision
```

### 1.2 Why DevOps Engineers need text processing

| Task                     | Example                           |
| ------------------------ | --------------------------------- |
| Log investigation        | Count HTTP 500 responses          |
| Security investigation   | Find failed SSH attempts          |
| Performance analysis     | Identify high-latency requests    |
| Configuration management | Extract a configuration value     |
| Server monitoring        | Summarize CPU or filesystem usage |
| CI/CD automation         | Parse test results                |
| Cloud automation         | Process AWS CLI output            |
| Data validation          | Check expected file contents      |
| Incident response        | Correlate timestamps and errors   |

### 1.3 Three standard streams

Linux processes commonly use three streams:

| Stream | File descriptor | Purpose       |
| ------ | --------------- | ------------- |
| stdin  | 0               | Input         |
| stdout | 1               | Normal output |
| stderr | 2               | Error output  |

Example:

```
cat /etc/hostname
```

The command reads a file and prints its contents to stdout.

Now:

```
cat /nonexistent-file
```

The error is normally written to stderr.

Understanding these streams is necessary for building reliable automation.

## 2. Create a practice workspace

We will use consistent sample files throughout this module.

### Step 1 — Create the directory

```
mkdir -p ~/text-labs
cd ~/text-labs
```

### Step 2 — Create a sample application log

```
cat > application.log <<'EOF'
2026-11-29T10:00:01Z INFO api Request completed
2026-11-29T10:01:12Z ERROR api Database timeout
2026-11-29T10:02:25Z WARNING auth Invalid password
2026-11-29T10:03:40Z ERROR nginx Upstream unavailable
2026-11-29T10:04:10Z INFO api Request completed
2026-11-29T10:05:33Z ERROR api Connection refused
2026-11-29T10:06:42Z WARNING disk Storage usage high
2026-11-29T10:07:59Z INFO api Health check passed
EOF
```

### Step 3 — Create a CSV file

```
cat > servers.csv <<'EOF'
hostname,environment,region,cpu
web-01,production,ap-south-1,75
web-02,production,ap-south-1,92
api-01,staging,ap-south-1,45
db-01,production,ap-south-1,88
EOF
```

These files will be used in the upcoming examples.

## 3. Viewing and inspecting files

Before searching or transforming a file, understand its contents and format.

### 3.1 `cat` — Display file contents

```
cat application.log
```

Show multiple files:

```
cat file1.txt file2.txt
```

Use `cat` for small files. Avoid printing very large production logs directly into the terminal.

### 3.2 `less` — Read large files

```
less application.log
```

Useful keys:

| Key      | Purpose        |
| -------- | -------------- |
| `/ERROR` | Search forward |
| `n`      | Next match     |
| `N`      | Previous match |
| `g`      | Beginning      |
| `G`      | End            |
| `q`      | Quit           |

### 3.3 `head` — First lines

```
head -n 5 application.log
```

### 3.4 `tail` — Last lines

```
tail -n 5 application.log
```

### 3.5 Follow live logs

```
tail -f application.log
```

For logs that may be renamed or recreated during rotation:

```
tail -F application.log
```

`-F` is generally more useful for tracking a log by filename across rotation.

### 3.6 `wc` — Count data

Count lines:

```
wc -l application.log
```

Count words:

```
wc -w application.log
```

Count bytes:

```
wc -c application.log
```

Count characters under the active locale:

```
wc -m application.log
```

### 3.7 Identify file type and encoding

```
file application.log
```

Inspect nonprinting characters:

```
cat -A application.log
```

This is useful when diagnosing Windows CRLF line endings, tabs, and unexpected control characters.

## 4. `grep` — Search and filter text

`grep` is one of the most important commands in Linux administration.

It searches input records—usually lines—and returns those matching a pattern.

### 4.1 Basic grep

```
grep "ERROR" application.log
```

Expected result:

```
2026-11-29T10:01:12Z ERROR api Database timeout
2026-11-29T10:03:40Z ERROR nginx Upstream unavailable
2026-11-29T10:05:33Z ERROR api Connection refused
```

### 4.2 Case-insensitive search

```
grep -i "error" application.log
```

### 4.3 Count matching lines

```
grep -c "ERROR" application.log
```

Output:

```
3
```

### 4.4 Display line numbers

```
grep -n "ERROR" application.log
```

### 4.5 Invert the match

```
grep -v "INFO" application.log
```

Returns all lines not containing `INFO`.

### 4.6 Match multiple patterns

```
grep -E "ERROR|WARNING" application.log
```

`-E` enables Extended Regular Expressions.

### 4.7 Fixed-string matching

```
grep -F "Connection refused" application.log
```

`-F` treats the pattern literally rather than as a regular expression.

This is useful when searching for paths, identifiers, and other strings containing special regex characters.

### 4.8 Search recursively

```
grep -R "DATABASE_HOST" ./config/
```

Be careful with recursive searches across sensitive, large, or binary directories.

### 4.9 Context lines

Show two lines before and after each match:

```
grep -C 2 "Database timeout" application.log
```

Before only:

```
grep -B 2 "Database timeout" application.log
```

After only:

```
grep -A 2 "Database timeout" application.log
```

### 4.10 Whole-word matching

```
grep -w "ERROR" application.log
```

### 4.11 Exact-line matching

```
grep -x "production" environment.txt
```

### 4.12 Detect whether a pattern exists

```
if grep -q "ERROR" application.log; then
    echo "Errors detected"
else
    echo "No matching errors"
fi
```

For production, remember that `grep` uses exit status `1` for no match and generally `2` for an error. Use explicit status handling if file-read failures must not be mistaken for an absence of errors.

### 4.13 grep command reference

| Command             | Purpose               |
| ------------------- | --------------------- |
| `grep PATTERN FILE` | Search                |
| `grep -i`           | Ignore case           |
| `grep -n`           | Show line numbers     |
| `grep -c`           | Count matching lines  |
| `grep -v`           | Invert match          |
| `grep -E`           | Extended regex        |
| `grep -F`           | Literal matching      |
| `grep -w`           | Whole word            |
| `grep -x`           | Whole line            |
| `grep -q`           | Quiet existence check |
| `grep -R`           | Recursive search      |
| `grep -A/-B/-C`     | Show context          |

**Production advice:** Prefer `grep -F` for literal search strings. It avoids accidental regular-expression interpretation.

## 5. Regular expressions

A regular expression, or **regex**, describes a pattern used to match text.

Regex is used by `grep`, `sed`, `awk`, monitoring tools, log processors, and programming languages.

### 5.1 Important regex symbols

| Symbol  | Meaning                                                          | Example           |
| ------- | ---------------------------------------------------------------- | ----------------- |
| `^`     | Beginning of line                                                | `^ERROR`          |
| `$`     | End of line                                                      | `failed$`         |
| `.`     | Any one character                                                | `a.c`             |
| `*`     | Zero or more of preceding pattern                                | `ab*`             |
| `+`     | One or more, with extended regex                                 | `ab+`             |
| `?`     | Optional, with extended regex                                    | `ab?`             |
| `[0-9]` | Digit                                                            | `[0-9]`           |
| `[A-Z]` | Uppercase character range                                        | `[A-Z]`           |
| `{3}`   | Exactly three repetitions, extended regex                        | `[0-9]{3}`        |
| `\\|`   | Alternative in extended regex, written as `\\|` here for display | `ERROR\\|WARNING` |
| `()`    | Grouping, extended regex                                         | `(ERROR\\|WARN)`  |

In actual `grep -E` expressions, alternatives use a literal `|` inside the quoted regex.

### 5.2 Find lines beginning with ERROR

```
grep '^ERROR' application.log
```

This produces no matches in the sample because the lines begin with timestamps.

To match the log-level field:

```
grep -E '^[^ ]+ ERROR ' application.log
```

### 5.3 Find lines ending with a word

```
grep 'timeout$' application.log
```

Matches are case-sensitive unless `-i` is used.

### 5.4 Match IPv4-like strings

```
grep -Eo '([0-9]{1,3}\.){3}[0-9]{1,3}' access.log
```

This matches strings shaped like IPv4 addresses but does not validate that every octet is between 0 and 255.

For true IP validation, use a proper IP-address parser.

### 5.5 Regex engine differences

Not every tool implements the same regex syntax.

| Tool        | Typical regex support                                               |
| ----------- | ------------------------------------------------------------------- |
| `grep`      | Basic regex by default                                              |
| `grep -E`   | Extended regex                                                      |
| `grep -P`   | PCRE, where compiled/supported                                      |
| `sed`       | Basic regex by default; extended via `-E` on common implementations |
| `awk`       | ERE-style regular expressions                                       |
| Python `re` | Python's regex syntax                                               |

Do not assume that a regex working in Python will behave identically in `grep` or `awk`.

## 6. `sed` — Stream editor

`sed` is used to transform, filter, and edit text.

Common production use cases include:

- Replacing configuration values.
- Removing or selecting lines.
- Formatting command output.
- Normalizing text during automation.

### 6.1 Basic replacement

```
echo "environment=development" |
sed 's/development/production/'
```

Output:

```
environment=production
```

### 6.2 Understanding the substitution syntax

```
s/old/new/g
│  │   │  │
│  │   │  └── Global: replace all matches in a line
│  │   └───── Replacement
│  └───────── Search pattern
└──────────── Substitution command
```

Without `g`, `sed` normally replaces the first match in each processed line.

### 6.3 Replace every occurrence

```
echo "error error error" |
sed 's/error/ERROR/g'
```

Output:

```
ERROR ERROR ERROR
```

### 6.4 Replace only a selected line

```
sed '2s/ERROR/CRITICAL/' application.log
```

This applies the substitution only to line 2.

### 6.5 Print specific lines

```
sed -n '2,5p' application.log
```

Displays lines 2 through 5.

### 6.6 Delete matching lines from output

```
sed '/INFO/d' application.log
```

This filters the displayed output without changing the source file.

### 6.7 Modify a file

GNU sed supports in-place editing:

```
sed -i.bak \
  's/development/staging/g' config.env
```

This modifies `config.env` and saves a backup as `config.env.bak`.

Before editing important configuration, verify the expected content and ensure the command targets the correct file.

### 6.8 Why blind replacements are dangerous

Suppose your configuration contains:

```
APP_ENV=development
DATABASE_NAME=development_db
```

A global replacement of `development` changes both values, potentially breaking database connectivity.

A more targeted pattern is:

```
sed -i.bak \
  's/^APP_ENV=development$/APP_ENV=production/' \
  config.env
```

For YAML, JSON, TOML, and other structured formats, a format-aware parser is usually safer than `sed`.

### 6.9 Common sed operations

| Expression             | Purpose                           |
| ---------------------- | --------------------------------- |
| `s/a/b/`               | Replace first match per line      |
| `s/a/b/g`              | Replace all matches per line      |
| `-n '1,5p'`            | Print lines 1–5                   |
| `/pattern/d`           | Remove matching lines from output |
| `/pattern/p` with `-n` | Print matching lines              |
| `-i.bak`               | Edit in place and keep backup     |

## 7. `awk` — Field processing and aggregation

`awk` is one of the most useful text-processing languages for DevOps.

While `grep` is excellent at selecting matching lines, `awk` can parse fields, apply conditions, calculate aggregates, and generate reports.

### 7.1 How awk works

Consider:

```
web-01 production 75
web-02 production 92
api-01 staging 45
```

An `awk` program can select columns:

```
awk '{print $1}' file.txt
```

Here:

- `$1`: first field.
- `$2`: second field.
- `$0`: entire record.
- `NF`: number of fields in the current record.
- `NR`: current total record number.
- `FS`: input field separator.
- `OFS`: output field separator.

### 7.2 Extract log fields

Our application log uses whitespace-separated fields:

```
2026-11-29T10:01:12Z ERROR api Database timeout
```

Run:

```
awk '{print $1, $2, $3}' application.log
```

Example:

```
2026-11-29T10:01:12Z ERROR api
```

### 7.3 Filter ERROR records

```
awk '$2 == "ERROR"' application.log
```

### 7.4 Count ERROR records

```
awk '$2 == "ERROR" {count++}
     END {print count+0}' application.log
```

Expected output:

```
3
```

### 7.5 Count log entries by severity

```
awk '{count[$2]++}
     END {
         for (level in count)
             print level, count[level]
     }' application.log
```

Expected counts, in unspecified order:

```
INFO 3
ERROR 3
WARNING 2
```

`awk` associative array iteration order is not necessarily sorted.

### 7.6 Extract values from CSV

For simple CSV data without quoted commas or embedded newlines:

```
awk -F, '{print $1, $4}' servers.csv
```

`-F,` tells awk to use a comma as the input field separator.

### 7.7 Filter high-CPU servers

```
awk -F, '
NR > 1 && $4+0 >= 80 {
    print $1, $2, $4
}' servers.csv
```

Expected output:

```
web-02 production 92
db-01 production 88
```

`$4+0` converts the field to a numeric value for this simple demonstration. A production script must validate the field before conversion.

### 7.8 Calculate average CPU

```
awk -F, '
NR > 1 {
    sum += $4
    count++
}
END {
    if (count > 0)
        printf "Average CPU: %.2f%%\n", sum/count
}' servers.csv
```

Output:

```
Average CPU: 75.00%
```

### 7.9 Find maximum usage

```
awk -F, '
NR > 1 && (!found || $4+0 > max) {
    found = 1
    max = $4+0
    host = $1
}
END {
    if (found)
        print host, max
}' servers.csv
```

Output:

```
web-02 92
```

### 7.10 `BEGIN` and `END`

An awk script often has three parts:

```
BEGIN {
    # Initialize
}

{
    # Process each record
}

END {
    # Print final results
}
```

This makes awk particularly useful for report generation.

### 7.11 When awk is not enough

Traditional `awk -F,` does not correctly parse every valid CSV document, particularly those containing quoted commas, quoted newlines, or escaped quotes.

For complex CSV, use Python's `csv` library or another standards-aware parser.

For JSON, prefer `jq`.

For large analytics workloads, a database or data-processing engine may be more appropriate than a shell pipeline.

## 8. `cut` — Extract columns and fields

`cut` extracts selected character positions, bytes, or delimiter-separated fields.

### 8.1 Extract usernames

Linux account information is commonly represented as colon-delimited records in `/etc/passwd`.

```
cut -d: -f1 /etc/passwd
```

Here:

- `-d:` specifies the delimiter.
- `-f1` selects field 1.

### 8.2 Extract multiple fields

```
cut -d: -f1,3 /etc/passwd
```

Shows the username and UID fields.

### 8.3 Extract CSV fields

```
cut -d, -f1,2 servers.csv
```

For our simple example:

```
hostname,environment
web-01,production
web-02,production
api-01,staging
db-01,production
```

### 8.4 Extract characters

```
echo "DEVOPS2026" | cut -c1-6
```

Output:

```
DEVOPS
```

### 8.5 `cut` vs `awk`

| Feature                  | cut         | awk         |
| ------------------------ | ----------- | ----------- |
| Simple column extraction | Excellent   | Excellent   |
| Conditional filtering    | Limited     | Excellent   |
| Arithmetic               | No          | Yes         |
| Aggregation              | No          | Yes         |
| Complex reports          | Limited     | Good        |
| Ease for simple fields   | Very simple | More syntax |

Use `cut` when the task is simple and the data format is predictable.

## 9. Sorting, counting, and identifying duplicates

Several small Linux utilities become powerful when combined.

### 9.1 `sort`

Sort alphabetically:

```
printf '%s\n' banana apple cherry | sort
```

Sort numerically:

```
printf '%s\n' 10 2 100 30 | sort -n
```

Descending numeric sort:

```
printf '%s\n' 10 2 100 30 | sort -nr
```

### 9.2 Sort by a particular field

For `servers.csv`, sorting by CPU percentage:

```
tail -n +2 servers.csv |
sort -t, -k4,4nr
```

Expected result:

```
web-02,production,ap-south-1,92
db-01,production,ap-south-1,88
web-01,production,ap-south-1,75
api-01,staging,ap-south-1,45
```

### 9.3 `uniq`

`uniq` removes or counts **adjacent** duplicate lines.

For example:

```
printf '%s\n' ERROR INFO ERROR |
uniq
```

The two `ERROR` lines are not adjacent, so both remain.

Correct deduplication for unordered lines:

```
printf '%s\n' ERROR INFO ERROR |
sort |
uniq
```

### 9.4 Count occurrences

```
awk '{print $2}' application.log |
sort |
uniq -c |
sort -nr
```

Expected output:

```
3 INFO
3 ERROR
2 WARNING
```

The relative order of the two categories with count 3 may differ.

### 9.5 Extract the top results

```
awk '{print $2}' application.log |
sort |
uniq -c |
sort -nr |
head -n 2
```

### 9.6 Alternative: One awk aggregation

You can also aggregate inside awk:

```
awk '{count[$2]++}
     END {
         for (level in count)
             print count[level], level
     }' application.log |
sort -nr
```

This avoids needing to sort the complete list of original severity values before counting, although the final output is still sorted by count.

### 9.7 Why this matters in production

The familiar pipeline:

```
Extract field → Sort → Count → Rank → Show top N
```

can answer questions such as:

- Which IP generates the most requests?
- Which HTTP status code is most common?
- Which error appears most frequently?
- Which service is responsible for the most warnings?
- Which host is consuming the most resources?

## 10. Character processing: `tr`, `paste`, and `join`

### 10.1 `tr` — Translate characters

Convert lowercase to uppercase:

```
echo "devops engineer" |
tr '[:lower:]' '[:upper:]'
```

Output:

```
DEVOPS ENGINEER
```

Remove carriage returns:

```
tr -d '\r' < windows-file.txt > unix-file.txt
```

This can help convert simple CRLF text into LF text. Use appropriate tools for files where preserving original encoding or line endings is critical.

### 10.2 Delete characters

```
echo "a:b:c:d" | tr -d ':'
```

Output:

```
abcd
```

### 10.3 Squeeze repeated characters

```
echo "a    b       c" |
tr -s ' '
```

Output:

```
a b c
```

### 10.4 `paste` — Combine files horizontally

Create:

```
printf 'web-01\nweb-02\n' > hosts.txt
printf '80\n90\n' > cpu.txt
```

Combine:

```
paste -d, hosts.txt cpu.txt
```

Output:

```
web-01,80
web-02,90
```

### 10.5 `join` — Combine matching records

`join` combines records using matching fields from sorted inputs.

For example, you might combine a hostname inventory with a separate environment inventory.

Both files normally need to be sorted by the join key first.

For large or complex datasets, a relational database or Python-based processing may be more maintainable.

## 11. `find` and `xargs` — Processing multiple files

Text analysis frequently begins with finding the correct files.

### 11.1 Find log files

```
find /var/log -type f -name '*.log'
```

### 11.2 Find files modified recently

```
find /var/log -type f -mmin -60
```

This identifies files modified within approximately the last 60 minutes.

### 11.3 Find large files

```
find /var/log -type f -size +100M
```

### 11.4 Search matching files

```
find /var/log -type f -name '*.log' \
  -exec grep -l 'ERROR' {} +
```

The `-exec ... {} +` form batches pathnames safely, including names containing spaces.

### 11.5 `xargs`

`xargs` constructs command arguments from input.

Simple example:

```
printf '%s\n' file1.txt file2.txt |
xargs wc -l
```

But ordinary whitespace-delimited input can break when filenames contain spaces, tabs, or newlines.

### 11.6 Safe filename processing

```
find /var/log -type f -name '*.log' -print0 |
xargs -0 -r grep -l 'ERROR'
```

The `-print0` and `-0` combination safely transports filenames containing unusual characters.

On GNU `xargs`, `-r` avoids running the command when there is no input.

### 11.7 Why not use `for FILE in $(find ...)`?

This pattern is unsafe:

```
for FILE in $(find /tmp -type f); do
    echo "$FILE"
done
```

It can split filenames on spaces and newlines and also trigger unwanted pathname expansion.

A safe Bash approach:

```
while IFS= read -r -d '' FILE; do
    printf '%s\n' "$FILE"
done < <(find /tmp -type f -print0)
```

For portability across different shells, `find -exec` is often simpler.

## 12. Pipelines, redirection, and command safety

### 12.1 Pipe operator

```
command1 | command2 | command3
```

The stdout of each stage becomes the stdin of the next stage.

### 12.2 Standard redirection

| Syntax | Meaning                                       |
| ------ | --------------------------------------------- |
| `>`    | Overwrite output file                         |
| `>>`   | Append to output file                         |
| `<`    | Read input from file                          |
| `2>`   | Redirect stderr                               |
| `2>&1` | Redirect stderr to current stdout destination |
| `\\|`  | Pipe stdout to next command                   |

### 12.3 Example report

```
grep 'ERROR' application.log \
  > errors-report.txt
```

### 12.4 Append new output

```
date -u >> report.log
```

### 12.5 Separate errors and normal output

```
grep -R 'ERROR' /var/log \
  > matches.txt \
  2> search-errors.txt
```

Now you can distinguish matching records from file-permission or read errors.

### 12.6 `tee`

Write to a file while also displaying output:

```
grep 'ERROR' application.log |
tee errors.txt
```

Append:

```
grep 'ERROR' application.log |
tee -a errors.txt
```

### 12.7 `pipefail`

By default, a Bash pipeline's exit status is normally that of its last command.

For example:

```
grep 'ERROR' missing.log | wc -l
```

`grep` may fail because the file is missing, while `wc -l` still exits successfully after counting zero input lines.

For automation:

```
set -o pipefail
```

Now an unsuccessful command in the pipeline can cause a nonzero overall pipeline result.

### 12.8 The difference between no matches and an error

This matters when using:

```
set -euo pipefail
```

A normal no-match result from `grep` has status 1, which can terminate a script that treats it as an unhandled failure.

Write scripts that distinguish expected absence from execution errors.

### 12.9 Secure temporary files

Avoid predictable shared filenames such as:

```
/tmp/report.txt
```

for sensitive or privileged data.

Instead:

```
TEMP_FILE="$(mktemp)"
```

And clean up:

```
trap 'rm -f -- "$TEMP_FILE"' EXIT
```

Control permissions and ensure the file is created on an appropriate filesystem.

## 13. JSON, CSV, and structured data

Modern DevOps work involves structured data as much as plain text.

Examples:

- AWS CLI JSON responses.
- Kubernetes API objects.
- Terraform output.
- Docker inspect output.
- CI/CD test results.
- Application API responses.

### 13.1 Why grep is not a JSON parser

Consider:

```
{
  "service": "api",
  "status": "healthy",
  "replicas": 3
}
```

You could search for `"status"` using grep, but this becomes unreliable when JSON formatting, nesting, escaping, or arrays change.

Use a structured JSON parser.

### 13.2 Install `jq`

Ubuntu:

```
sudo apt install -y jq
```

Amazon Linux 2023:

```
sudo dnf install -y jq
```

### 13.3 Create a sample JSON file

```
cat > deployment.json <<'EOF'
{
  "application": "job-portal",
  "environment": "production",
  "replicas": 3,
  "status": "healthy",
  "containers": [
    {"name": "frontend", "ready": true},
    {"name": "backend", "ready": true}
  ]
}
EOF
```

### 13.4 Extract a value

```
jq -r '.status' deployment.json
```

Output:

```
healthy
```

### 13.5 Extract nested array elements

```
jq -r '.containers[].name' deployment.json
```

Output:

```
frontend
backend
```

### 13.6 Filter array records

```
jq -r '.containers[] | select(.ready == true) | .name' deployment.json
```

### 13.7 Validate a required field

```
jq -e '.status == "healthy"' deployment.json
```

`jq -e` provides an exit status suitable for many automated conditions.

### 13.8 AWS CLI example

List EC2 instance identifiers from an AWS account where you have authorization:

```
aws ec2 describe-instances \
  --query 'Reservations[].Instances[].InstanceId' \
  --output text
```

AWS CLI supports its own JMESPath query syntax.

This can avoid passing large JSON responses through extra shell commands.

### 13.9 Kubernetes example

```
kubectl get pods -n default -o json |
jq -r '.items[].metadata.name'
```

Kubernetes also supports JSONPath and custom-column output.

### 13.10 Tool selection

| Data format               | Recommended approach                   |
| ------------------------- | -------------------------------------- |
| Plain line-based logs     | `grep`, `awk`, `sed`                   |
| Simple delimited files    | `cut`, `awk`                           |
| Complex CSV               | Python `csv` or standards-aware parser |
| JSON                      | `jq`                                   |
| YAML                      | `yq` or another validated YAML parser  |
| AWS CLI output            | `--query` and `--output`               |
| Kubernetes objects        | `-o json`, JSONPath, `jq`              |
| Large relational datasets | Database queries                       |

**Production principle:** Process data according to its actual format instead of relying on assumptions about whitespace and human-readable output.

## 14. Real-world project — Nginx access log analysis

This is a common DevOps troubleshooting task.

Suppose a web application becomes slow and returns HTTP errors.

You need to identify:

- Total requests.
- HTTP status-code counts.
- Top requesting IP addresses.
- Requests returning HTTP 500.
- Potentially suspicious request patterns.

### 14.1 Sample access logs

Create:

```
cat > access.log <<'EOF'
192.0.2.10 - - [29/Nov/2026:10:00:01 +0000] "GET / HTTP/1.1" 200 1200
192.0.2.11 - - [29/Nov/2026:10:00:02 +0000] "GET /api HTTP/1.1" 500 300
192.0.2.10 - - [29/Nov/2026:10:00:03 +0000] "GET /login HTTP/1.1" 200 800
192.0.2.12 - - [29/Nov/2026:10:00:04 +0000] "GET /api HTTP/1.1" 502 200
192.0.2.11 - - [29/Nov/2026:10:00:05 +0000] "GET /api HTTP/1.1" 500 300
192.0.2.11 - - [29/Nov/2026:10:00:06 +0000] "GET /api HTTP/1.1" 500 300
192.0.2.10 - - [29/Nov/2026:10:00:07 +0000] "GET / HTTP/1.1" 200 1200
EOF
```

This uses a common, simplified combined-log-like format. Actual Nginx log formats are configurable, so field positions and formats must be validated.

### 14.2 Count total requests

```
wc -l < access.log
```

Output:

```
7
```

### 14.3 Find top IP addresses

```
awk '{print $1}' access.log |
sort |
uniq -c |
sort -nr
```

Expected counts:

```
3 192.0.2.11
3 192.0.2.10
1 192.0.2.12
```

Ties may appear in different order.

### 14.4 Count HTTP status codes

In this specific sample format, the status code is field 9:

```
awk '{print $9}' access.log |
sort |
uniq -c |
sort -nr
```

Expected output:

```
3 500
3 200
1 502
```

This field position will not work for every possible Nginx log format, especially where quoted request fields contain spaces or the log format differs.

### 14.5 Find HTTP 500 responses

```
awk '$9 == 500' access.log
```

### 14.6 Find IP addresses generating HTTP 500

```
awk '$9 == 500 {print $1}' access.log |
sort |
uniq -c |
sort -nr
```

Output:

```
3 192.0.2.11
```

### 14.7 Count server errors

For this sample:

```
awk '$9 ~ /^5[0-9][0-9]$/ {count++}
     END {print count+0}' access.log
```

Output:

```
4
```

### 14.8 Root cause analysis

Finding that one IP generated three HTTP 500 responses does not prove it caused the incident.

HTTP 500 usually indicates that the server failed to process a request successfully.

Investigate:

1. Nginx error logs.
2. Application logs.
3. Database availability.
4. Recent deployments.
5. Application latency and resource metrics.
6. Whether the failures affect multiple clients.

Text processing should guide investigation, not replace root cause analysis.

## 15. Production project — Automated log analysis report

Build a Bash script that processes an application log, counts severity levels, and generates a report.

### Create the script

```
nano log-report.sh
```

```
#!/usr/bin/env bash
set -Eeuo pipefail

if (( $# != 2 )); then
    echo "Usage: $0 LOG_FILE REPORT_FILE" >&2
    exit 2
fi

LOG_FILE="$1"
REPORT_FILE="$2"

if [[ ! -f "$LOG_FILE" || ! -r "$LOG_FILE" ]]; then
    echo "ERROR: Log file unavailable" >&2
    exit 1
fi

# Protect files created by this script.
umask 077

REPORT_DIR="$(dirname -- "$REPORT_FILE")"

if [[ ! -d "$REPORT_DIR" ]]; then
    echo "ERROR: Report directory does not exist" >&2
    exit 1
fi

TEMP_REPORT="$(mktemp "$REPORT_DIR/.report.XXXXXXXX")"

cleanup() {
    rm -f -- "$TEMP_REPORT"
}

trap cleanup EXIT

{
    printf 'LINUX APPLICATION LOG REPORT\n'
    printf 'Generated: %s\n' "$(date -u +%FT%TZ)"
    printf 'Source: %s\n\n' "$LOG_FILE"

    printf 'Total records: '
    wc -l < "$LOG_FILE"

    printf '\nSeverity counts:\n'

    awk '
      $2 == "INFO" || $2 == "WARNING" || $2 == "ERROR" {
          count[$2]++
      }
      END {
          printf "INFO: %d\n", count["INFO"]
          printf "WARNING: %d\n", count["WARNING"]
          printf "ERROR: %d\n", count["ERROR"]
      }
    ' "$LOG_FILE"

    printf '\nRecent ERROR records:\n'

    awk '$2 == "ERROR"' "$LOG_FILE" |
        tail -n 10

} > "$TEMP_REPORT"

mv -f -- "$TEMP_REPORT" "$REPORT_FILE"

printf 'Report created: %s\n' "$REPORT_FILE"
```

### Run

```
chmod +x log-report.sh
```

```
./log-report.sh application.log report.txt
```

Inspect:

```
cat report.txt
```

### Expected report

```
LINUX APPLICATION LOG REPORT
Generated: 2026-11-29T...

Total records: 8

Severity counts:
INFO: 3
WARNING: 2
ERROR: 3

Recent ERROR records:
2026-11-29T10:01:12Z ERROR api Database timeout
2026-11-29T10:03:40Z ERROR nginx Upstream unavailable
2026-11-29T10:05:33Z ERROR api Connection refused
```

### What this project teaches

- Input validation.
- Exit-code handling.
- `awk` aggregation.
- Pipeline processing.
- Temporary-file cleanup.
- Restrictive output permissions.
- Atomic replacement of a report within one filesystem.
- Reusable command-line arguments.

### Production improvements

The example assumes a simple and consistent log format.

For production deployment, add structured log support, log rotation handling, explicit time-window filtering, monitored execution, and tests for missing, corrupted, or unexpectedly formatted records.

Use file locks when multiple scheduled executions could write to the same report.

## 16. Performance and security best practices

Text processing can become inefficient or dangerous when applied incorrectly.

### 16.1 Avoid unnecessary processes

For a small log:

```
grep -c 'ERROR' application.log
```

is usually simpler than:

```
grep 'ERROR' application.log | wc -l
```

However, these expressions have different exit-status behavior and may differ depending on how multiple input files are handled.

### 16.2 Process large files as streams

Avoid loading an entire massive log into a shell variable:

```
LOG_CONTENT="$(cat enormous.log)"
```

Prefer streaming tools:

```
awk '$2 == "ERROR"' enormous.log
```

### 16.3 Restrict the search scope

Instead of scanning an entire filesystem:

```
grep -R 'ERROR' /
```

search the relevant directory and file types:

```
grep -R --include='*.log' \
  'ERROR' /var/log/myapp/
```

### 16.4 Set the locale deliberately

Sorting, character classes, and text processing can be locale-sensitive.

For deterministic byte-oriented sorting:

```
LC_ALL=C sort input.txt
```

Use the appropriate locale and encoding rules when processing international text.

### 16.5 Protect sensitive logs

Logs may contain:

- Usernames and IP addresses.
- Authentication details.
- Internal hostnames.
- API responses.
- Tokens accidentally written by applications.
- Personal or business data.

Avoid sending raw production logs to public destinations or unapproved analytics systems.

Redact sensitive fields and apply access controls before sharing reports.

### 16.6 Never execute untrusted text

Do not take arbitrary data extracted from a log and execute it as a shell command.

Avoid constructing commands with `eval` or unsafe string interpolation.

Use validated arguments, quoted expansions, and proper parsers.

### 16.7 Preserve originals during investigations

When analyzing security incidents, retain unmodified source logs and create derived reports separately.

Modifying evidence with `sed -i`, truncating active logs, or deleting files can make later investigation difficult.

## 17. Common troubleshooting problems

| Problem                                  | Likely reason                                | Diagnostic approach                    |
| ---------------------------------------- | -------------------------------------------- | -------------------------------------- |
| `grep` finds nothing                     | Case mismatch, wrong file, no matching lines | Inspect sample records and exit status |
| `awk` extracts wrong field               | Input delimiter or format differs            | Inspect raw records and `NF`           |
| `sed` changes too much                   | Pattern is too broad                         | Preview without `-i`                   |
| `uniq` doesn't remove duplicates         | Input not sorted or duplicates not adjacent  | `sort` before `uniq`                   |
| CSV parsing breaks                       | Quoted commas or newlines                    | Use a proper CSV parser                |
| Script works locally but not in cron     | PATH, permissions, working directory         | Use absolute paths and check logs      |
| Pipeline reports success despite failure | No `pipefail`                                | Inspect command statuses               |
| Filenames break a loop                   | Whitespace-based splitting                   | Use NUL-delimited processing           |
| Wrong sort order                         | Alphabetical vs numeric sorting              | Use `sort -n` or `sort -k`             |
| JSON parsing breaks                      | Using plain-text tools on structured data    | Use `jq`                               |
| Large job is too slow                    | Too many passes or excessive sorting         | Stream, filter early, benchmark        |
| Text looks corrupted                     | Encoding or line-ending mismatch             | Inspect using `file`, `od`, locale     |

### Troubleshooting process

When a text-processing pipeline produces incorrect output:

1. Inspect several raw input records.
2. Confirm encoding, delimiters, and record structure.
3. Test each pipeline stage separately.
4. Check exit codes and stderr.
5. Validate results against a small manually verified sample.
6. Test missing and malformed inputs.
7. Re-run against a larger sample.
8. Automate the validated process.

## 18. Hands-on text-processing labs

### Lab 1 — File inspection

- Create sample logs and CSV files
- Use cat and less
- Display first and last lines
- Follow a changing log
- Count lines, bytes and words

### Lab 2 — grep

- Search ERROR records
- Use case-insensitive search
- Find multiple patterns
- Display context around matches
- Distinguish no-match from read errors

### Lab 3 — Regular expressions

- Match beginning and end of lines
- Use character classes
- Use grouping and alternation
- Match repeated patterns
- Compare literal matching with regex

### Lab 4 — sed

- Replace a test configuration value
- Replace every match on a line
- Print selected line ranges
- Filter unwanted records
- Test safe in-place editing with backups

### Lab 5 — awk

- Extract fields from logs
- Count records by severity
- Filter CSV records numerically
- Calculate average CPU
- Generate a grouped report

### Lab 6 — Sorting and aggregation

- Sort text and numbers
- Sort using a selected field
- Remove adjacent duplicates
- Count occurrences using uniq
- Identify top-N results

### Lab 7 — Files and streams

- Use cut and tr
- Combine files using paste
- Locate log files using find
- Use NUL-delimited xargs
- Practice safe pipeline redirection

### Lab 8 — Structured data

- Install jq
- Extract JSON fields
- Filter JSON arrays
- Query AWS CLI output where authorized
- Query Kubernetes resources in a lab

### Lab 9 — Production log analysis

- Count Nginx HTTP status codes
- Find top requesting IPs
- Identify server errors
- Compare error patterns with application logs
- Write a root-cause-analysis report

### Lab 10 — Automation capstone

- Build a parameterized log-report script
- Implement error handling
- Create temporary files safely
- Automate a daily report
- Validate output and failure scenarios

## 19. Text processing interview questions

Use these questions to review the preceding chapters.

1. What is text processing in Linux?

2. What is the difference between stdin, stdout and stderr?

3. What is the difference between cat and less?

4. What is the difference between tail -f and tail -F?

5. What is grep?

6. What is grep -E?

7. What is grep -F?

8. What is the difference between grep and awk?

9. What is sed?

10. What does sed -i do?

11. What is awk $1?

12. What are NR and NF in awk?

13. What is an awk associative array?

14. What is the difference between cut and awk?

15. Why is sort commonly used before uniq?

16. What does sort -nr do?

17. What does wc -l do?

18. What is the difference between > and >>?

19. What is a pipeline?

20. What is pipefail?

21. Why use find -print0 and xargs -0?

22. Why shouldn't you parse JSON using grep?

23. What is jq?

24. How would you find the most frequent HTTP status code?

25. How would you investigate increasing HTTP 500 errors?

26. How do you process extremely large log files efficiently?

27. Why should production logs be treated as sensitive?

## 20. Essential text-processing command reference

| Command      | Purpose                          |
| ------------ | -------------------------------- |
| `cat`        | Display file contents            |
| `less`       | Read large files interactively   |
| `head`       | First lines                      |
| `tail`       | Last lines                       |
| `tail -F`    | Follow filename across rotation  |
| `wc`         | Count lines, words or bytes      |
| `grep`       | Search text                      |
| `grep -E`    | Extended regex                   |
| `grep -F`    | Literal search                   |
| `sed`        | Stream transformations           |
| `awk`        | Field processing and aggregation |
| `cut`        | Extract fields or characters     |
| `sort`       | Sort records                     |
| `uniq`       | Count/remove adjacent duplicates |
| `tr`         | Character translation/deletion   |
| `paste`      | Combine files side by side       |
| `join`       | Join records using matching keys |
| `find`       | Locate files                     |
| `xargs`      | Build command arguments          |
| `tee`        | Display and save output          |
| `file`       | Identify file type               |
| `jq`         | Parse and transform JSON         |
| `journalctl` | Query systemd journal records    |
| `zgrep`      | Search compressed log files      |

## 21. Final capstone — Production Linux Log Analytics Toolkit

### Project objective

Build a reusable Linux text-processing toolkit for monitoring and investigating an EC2-hosted application.

### Recommended repository structure

```
linux-log-analytics/
├── sample-data/
│   ├── application.log
│   ├── access.log
│   ├── servers.csv
│   └── deployment.json
├── scripts/
│   ├── count-errors.sh
│   ├── http-status-report.sh
│   ├── top-ips.sh
│   ├── disk-report.sh
│   └── service-summary.sh
├── tests/
├── reports/
├── .github/
│   └── workflows/
│       └── validate.yml
└── README.md
```

### Required project features

1. Accept log paths and time ranges as inputs.
2. Validate missing or unreadable files.
3. Count ERROR and WARNING events.
4. Calculate HTTP status-code distributions.
5. Identify top request sources.
6. Extract and summarize application errors.
7. Support simple CSV and structured JSON inputs.
8. Produce timestamped reports.
9. Handle malformed input gracefully.
10. Avoid modifying the original logs.
11. Run syntax and static-analysis checks in CI.
12. Provide repeatable tests using sample data.
13. Schedule report generation with cron or systemd.
14. Restrict access to sensitive reports.
15. Document how the toolkit supports production incident response.

### Success criteria

You have mastered this module when you can inspect an unfamiliar log format, select the appropriate processing tool, construct an accurate pipeline, validate the output, handle failures and edge cases, and turn the process into reusable automation.

**Key engineering principle:** The goal of Linux text processing is not to memorize commands. It is to transform raw operating-system and application data into trustworthy information that supports engineering decisions.

**Next module: Module 26 — Linux Troubleshooting & Incident Response** — combining all previous Linux administration skills to diagnose real production failures through a structured root-cause-analysis methodology.
