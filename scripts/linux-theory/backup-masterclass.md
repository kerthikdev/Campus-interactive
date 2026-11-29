# Linux Administration Masterclass — Module 24: Backup & Restore Management

Beginner → Intermediate → Advanced → Production DevOps / Cloud / SRE

**Backup and Restore Management** is the process of creating recoverable copies of important data, protecting those copies, and restoring systems or applications after accidental deletion, corruption, hardware failures, cyberattacks, or infrastructure outages.

For a DevOps or Cloud Engineer, the most important principle is:

**A backup is not proven successful merely because a file or snapshot was created. It must be possible to restore the required data and verify that the recovered application works correctly.**

In this module, you'll learn Linux file backups, `tar`, `rsync`, database backups, snapshot strategies, AWS S3 and EBS backups, automation, disaster recovery, and real-world production recovery procedures.

## Module 24 syllabus

| Section | Topic                          | Practical outcome                       |
| ------- | ------------------------------ | --------------------------------------- |
| 1       | Backup fundamentals            | Understand backup objectives            |
| 2       | Backup types                   | Compare full, incremental, differential |
| 3       | RPO and RTO                    | Define recovery requirements            |
| 4       | Linux backup tools             | Use `tar`, `rsync`, compression         |
| 5       | Database backup                | Protect transactional data              |
| 6       | Filesystem snapshots           | Understand consistent recovery points   |
| 7       | AWS EBS snapshots              | Protect cloud block volumes             |
| 8       | AWS S3                         | Store and secure backup copies          |
| 9       | AWS Backup                     | Manage backup policies                  |
| 10      | Backup automation              | Build reliable scheduled jobs           |
| 11      | Restore procedures             | Recover files, disks and applications   |
| 12      | Disaster recovery              | Design recovery architectures           |
| 13      | Security and ransomware        | Protect backup integrity                |
| 14      | Monitoring and troubleshooting | Detect failed backups                   |
| 15      | Production projects            | Practice operational recovery           |
| 16      | Interviews and capstone        | Demonstrate job-ready skills            |

## 1. What is a backup?

A backup is a separate recoverable copy of information maintained to restore it after loss, corruption, or other failure.

Imagine an AWS EC2 instance hosting a Django application and PostgreSQL database.

The application contains:

- Source code and application configuration.
- User-uploaded documents.
- Database records.
- Secrets and service configuration.
- Logs required for auditing.
- Infrastructure configuration.

Not every component needs to be backed up in the same way.

For example, application code may already be stored in Git, but database transactions and uploaded files require their own recovery mechanisms.

### 1.1 Production backup architecture

```
                Production application
                         |
          +--------------+--------------+
          |              |              |
     Database         User files    Configuration
          |              |              |
      DB backup        File backup    Version control /
          |              |           configuration backup
          +--------------+--------------+
                         |
                  Backup pipeline
                         |
              Verify and encrypt
                         |
               Protected storage
                         |
               +---------+---------+
               |                   |
          Local/primary       Offsite copy
          backup location     or backup account
               |                   |
               +---------+---------+
                         |
                  Restore testing
                         |
                Disaster recovery
```

### 1.2 Backup vs snapshot vs replication

| Mechanism         | Main purpose                            | Important limitation                         |
| ----------------- | --------------------------------------- | -------------------------------------------- |
| Backup            | Recover older data or application state | Must be protected and tested                 |
| Snapshot          | Capture a point-in-time storage state   | May not be application-consistent            |
| Replication       | Maintain another copy of data           | Corruption and deletion may replicate        |
| High availability | Reduce service interruption             | Does not replace historical backups          |
| Version control   | Track source/configuration changes      | Does not automatically protect database data |

**Example:** If a user accidentally deletes important database records, database replication may replicate those deletions immediately. A historical backup or point-in-time recovery capability is needed.

## 2. Types of backups

### 2.1 Full backup

A full backup copies all selected data at a given point.

Example:

```
Sunday:  Full backup of 100 GB
```

Advantages: straightforward restore, fewer dependencies.

Disadvantages: longer backups and higher storage requirements.

### 2.2 Incremental backup

An incremental backup stores changes since the previous relevant backup.

```
Sunday:     Full — 100 GB
Monday:     Incremental — 5 GB
Tuesday:    Incremental — 3 GB
Wednesday:  Incremental — 2 GB
```

To restore Wednesday's state in a traditional chain-based design, you may need the full backup and all subsequent incremental backups.

### 2.3 Differential backup

A differential backup captures changes since the most recent full backup.

```
Sunday:     Full — 100 GB
Monday:     Differential — 5 GB
Tuesday:    Differential — 8 GB
Wednesday:  Differential — 10 GB
```

Traditional differential restores generally require the full backup and the selected differential.

### 2.4 Comparison

| Feature            | Full               | Incremental                 | Differential                    |
| ------------------ | ------------------ | --------------------------- | ------------------------------- |
| Backup duration    | Usually longest    | Usually shortest            | Grows between full backups      |
| Storage use        | Highest per backup | Usually lowest              | Intermediate                    |
| Restore complexity | Low                | Higher                      | Moderate                        |
| Dependencies       | One backup set     | Base plus incremental chain | Base plus selected differential |
| Typical use        | Baselines          | Frequent recovery points    | Balanced restore strategy       |

Actual behavior depends on the backup software. Some modern backup tools use chunk deduplication and synthetic full backups rather than simple file-based chains.

### 2.5 Choosing a strategy

For a small static configuration directory, a daily full archive may be sufficient.

For a large database with continuous transactions, scheduled full backups plus transaction-log archiving and point-in-time recovery can provide better protection.

For a large application filesystem, an incremental or deduplicated backup tool may reduce data transfer and storage cost.

## 3. RPO and RTO — The two most important recovery objectives

These two concepts frequently appear in DevOps, SRE, AWS, and disaster recovery interviews.

### 3.1 Recovery Point Objective (RPO)

**RPO is the maximum acceptable amount of data loss measured as time.**

Suppose you back up a database every six hours.

If the system fails just before the next backup, you may lose almost six hours of changes, assuming no other recovery mechanism exists.

### 3.2 Recovery Time Objective (RTO)

**RTO is the target duration for restoring a service after an incident.**

If your application's RTO is one hour, your architecture and procedures must aim to restore acceptable service within that period.

### 3.3 Example recovery timeline

Example: Database failure at 12:00

11:45 — Last recoverable point

12:00 — Failure

RPO example: up to 15 minutes of data loss

12:00 — Failure

13:00 — Recovery target

RTO example: restore service within 60 minutes

### 3.4 Set RPO and RTO based on business requirements

| Workload                        | Illustrative RPO | Illustrative RTO |
| ------------------------------- | ---------------- | ---------------- |
| Development environment         | 24 hours         | 8 hours          |
| Internal reporting              | 4 hours          | 4 hours          |
| Student management platform     | 1 hour           | 2 hours          |
| Critical transactional database | 5 minutes        | 30 minutes       |

These are examples, not industry standards. Targets should be determined by the business and validated through recovery testing.

### Interactive recovery objective calculator

Enter a backup interval, data size and effective throughput below to estimate the scheduling gap and idealized transfer time.

Assumes a complete recoverable backup at every interval and constant transfer speed. Actual RPO may be worse when backup jobs take time or fail; actual RTO also includes provisioning, data processing, verification and application recovery.

## 4. Linux backups using `tar`

`tar` is a standard Linux utility for creating archives containing files and directories.

It is useful for:

- Application configuration backups.
- Small website backups.
- Home directory archives.
- Deployment artifacts.
- File-level disaster recovery.

### 4.1 Essential `tar` options

| Option | Purpose                                                   |
| ------ | --------------------------------------------------------- |
| `-c`   | Create archive                                            |
| `-x`   | Extract archive                                           |
| `-t`   | List archive contents                                     |
| `-f`   | Specify archive filename                                  |
| `-v`   | Verbose output                                            |
| `-z`   | gzip compression                                          |
| `-C`   | Change directory before processing                        |
| `-p`   | Preserve file permissions when extracting, as appropriate |

### 4.2 Create your first backup

Create a safe practice directory:

```
mkdir -p ~/backup-lab/source
mkdir -p ~/backup-lab/backups

echo "Database configuration" \
  > ~/backup-lab/source/config.txt

echo "Application data" \
  > ~/backup-lab/source/data.txt
```

Create an archive:

```
tar -czf ~/backup-lab/backups/source.tar.gz \
  -C ~/backup-lab source
```

### 4.3 List archive contents

```
tar -tzf ~/backup-lab/backups/source.tar.gz
```

Expected contents:

```
source/
source/config.txt
source/data.txt
```

### 4.4 Restore into a separate directory

```
mkdir -p ~/backup-lab/restore
```

```
tar -xzf ~/backup-lab/backups/source.tar.gz \
  -C ~/backup-lab/restore
```

Verify:

```
diff -r \
  ~/backup-lab/source \
  ~/backup-lab/restore/source
```

If `diff` produces no output and exits successfully, the tested directory contents match for the comparison performed.

### 4.5 Verify compressed archive integrity

```
gzip -t ~/backup-lab/backups/source.tar.gz
```

Test archive readability:

```
tar -tzf ~/backup-lab/backups/source.tar.gz > /dev/null
```

These checks do not prove that the source data was consistent at backup time or that the archive contains every required file.

### 4.6 Generate a checksum

```
cd ~/backup-lab/backups

sha256sum source.tar.gz > source.tar.gz.sha256
```

Verify later:

```
sha256sum -c source.tar.gz.sha256
```

A checksum detects changes relative to the stored digest. It is not sufficient to establish authenticity if an attacker can replace both the file and checksum.

### 4.7 `tar` production limitations

A simple `tar` archive is not always ideal for:

- Databases actively receiving writes.
- Files changing during backup.
- Extremely large datasets.
- Fine-grained incremental recovery.
- Complex permission, ACL, xattr, and SELinux metadata requirements.

For those environments, select a backup tool that explicitly supports the required consistency and metadata guarantees.

## 5. `rsync` — Incremental file synchronization

`rsync` efficiently synchronizes directories and transfers changed files.

It is commonly used for:

- Server migration.
- File-level backup.
- Remote directory synchronization.
- Moving application assets.
- Maintaining secondary copies of files.

### 5.1 Install rsync

Ubuntu:

```
sudo apt install -y rsync
```

Amazon Linux 2023:

```
sudo dnf install -y rsync
```

### 5.2 Copy files locally

```
rsync -av ~/backup-lab/source/ \
  ~/backup-lab/rsync-copy/
```

Options:

| Option      | Purpose                                      |
| ----------- | -------------------------------------------- |
| `-a`        | Archive mode; preserves many file attributes |
| `-v`        | Verbose output                               |
| `-z`        | Compress transferred data when useful        |
| `--dry-run` | Preview intended changes                     |
| `--delete`  | Remove destination files absent from source  |

### 5.3 Trailing slash difference

Compare:

```
rsync -av source/ destination/
```

with:

```
rsync -av source destination/
```

With a trailing slash on the source, rsync copies the **contents** of that directory.

Without it, rsync copies the directory itself into the destination.

This difference is an important source of deployment and backup errors.

### 5.4 Remote backup over SSH

```
rsync -avz \
  -e "ssh -i ~/.ssh/backup_key" \
  /srv/appdata/ \
  backupuser@BACKUP_HOST:/srv/backups/appdata/
```

This requires approved SSH access and suitable permissions on the destination.

### 5.5 Preview before synchronization

```
rsync -av --dry-run \
  /srv/appdata/ \
  /srv/backups/appdata/
```

### 5.6 Why `--delete` can be dangerous

Consider:

```
rsync -av --delete source/ destination/
```

If a file is deleted from `source`, the same file may be removed from `destination`.

This is synchronization behavior, not necessarily desirable backup behavior.

**A mirror is not a reliable historical backup by itself.**

For recoverable history, use versioned snapshots, immutable backup archives, or dedicated backup software.

### 5.7 rsync and file consistency

`rsync` does not automatically provide a transactionally consistent point-in-time copy of a changing application dataset.

If files change while rsync is reading them, the destination may represent data from different moments.

Use application-aware coordination or snapshots when consistency matters.

## 6. Database backup and restoration

Databases require special consideration because they modify data concurrently and maintain internal consistency rules.

A simple archive of a live database's data directory may be unsafe.

### 6.1 Logical vs physical database backups

| Backup type           | Description                                   | Typical benefit                       |
| --------------------- | --------------------------------------------- | ------------------------------------- |
| Logical               | Export schema and database contents           | Portability and selective restoration |
| Physical              | Copy database files through supported methods | Efficient large-database recovery     |
| Transaction-log-based | Retain logs needed to replay changes          | Point-in-time recovery                |

### 6.2 PostgreSQL backup using `pg_dump`

For a database named `appdb`:

```
pg_dump -U postgres \
  -d appdb \
  -Fc \
  -f appdb.dump
```

`-Fc` uses PostgreSQL's custom archive format.

This is a logical database backup, and the command requires suitable database access.

### 6.3 Verify archive structure

```
pg_restore --list appdb.dump
```

This verifies that the archive can be inspected but does not prove a complete successful restore.

### 6.4 Restore into a separate test database

Create a suitable empty database:

```
createdb -U postgres appdb_restore_test
```

Restore:

```
pg_restore -U postgres \
  -d appdb_restore_test \
  --exit-on-error \
  appdb.dump
```

This assumes appropriate database credentials and permissions.

Verify important tables, row counts, application queries, and schema behavior.

The official PostgreSQL documentation describes `pg_restore` as the utility for restoring archive formats created by `pg_dump`. 

[image](https://www.google.com/s2/favicons?domain=https://www.postgresql.org\&sz=32)

PostgreSQL



### 6.5 PostgreSQL point-in-time recovery

For small applications, periodic `pg_dump` backups may meet the recovery requirements.

For workloads requiring tighter RPOs, PostgreSQL supports physical backups combined with Write-Ahead Log (WAL) archiving and recovery procedures.

Conceptually:

```
Physical base backup
         |
         v
WAL archive sequence
         |
         v
Restore base backup
         |
         v
Replay WAL to selected recovery point
```

PITR is version- and configuration-dependent and requires testing with the exact PostgreSQL version and backup tooling.

### 6.6 MySQL backup

A common logical backup command:

```
mysqldump \
  --single-transaction \
  -u backupuser \
  -p \
  appdb > appdb.sql
```

`--single-transaction` is appropriate for transactional engines such as InnoDB under compatible workload and schema-change conditions.

It does not automatically make every storage engine or concurrent DDL operation consistent.

### 6.7 MySQL restore

On a dedicated test database:

```
mysql -u restoreuser -p \
  appdb_restore_test < appdb.sql
```

**Never overwrite a production database just to test a backup.**

### 6.8 Database restoration checklist

A complete database restore must verify:

- Compatible database engine and version.
- Correct schema.
- Expected tables and row counts.
- Required users, roles, and extensions.
- Referential integrity.
- Application connectivity.
- Correct transaction recovery point.
- No unintended writes to production systems.

## 7. Filesystem snapshots and backup consistency

A snapshot captures storage state at a particular point in time.

However, not every snapshot provides the same consistency guarantees.

### 7.1 Consistency levels

| Level                  | Meaning                                                                                      |
| ---------------------- | -------------------------------------------------------------------------------------------- |
| Crash-consistent       | Represents storage state similar to an abrupt interruption                                   |
| Filesystem-consistent  | Filesystem data and metadata are coordinated appropriately                                   |
| Application-consistent | Application data is coordinated so recovery meets the application's consistency requirements |

### 7.2 Example: Database using multiple files

Imagine PostgreSQL data distributed across multiple storage locations.

A snapshot taken while transactions are active may require PostgreSQL recovery mechanisms to produce a usable database.

If related data spans multiple volumes, independent snapshots taken at different moments may not form a consistent recovery set.

### 7.3 Snapshot coordination

A common application-aware workflow is:

```
Prepare application
        |
Flush or quiesce writes where appropriate
        |
Create coordinated snapshot
        |
Resume normal writes
        |
Verify snapshot completion
        |
Test restore
```

The exact method depends on the database, filesystem, storage service, and downtime requirements.

Do not freeze an active filesystem or database without a tested runbook and guaranteed cleanup procedure.

## 8. AWS EBS snapshots

Amazon EBS snapshots are point-in-time backups of EBS volume data.

Snapshots are managed separately from the original EBS volume, and AWS can use snapshot data to create new volumes for restoration.

EBS snapshots are incremental at the storage-service level, while each completed snapshot provides the information needed to restore the captured volume state. 

[image](https://www.google.com/s2/favicons?domain=https://docs.aws.amazon.com\&sz=32)

Amazon EBS



### 8.1 Example architecture

```
EC2 instance
    |
    v
EBS volume
    |
    v
EBS snapshot
    |
    +----> Snapshot retention
    |
    +----> Cross-Region copy
    |
    +----> Recovery EBS volume
                    |
                    v
             Recovery EC2 instance
```

### 8.2 Inspect EBS volumes

Using AWS CLI with authorized permissions:

```
aws ec2 describe-volumes \
  --filters "Name=attachment.instance-id,Values=INSTANCE_ID"
```

Replace `INSTANCE_ID` with the actual identifier.

### 8.3 Create a snapshot

For an authorized, identified volume:

```
aws ec2 create-snapshot \
  --volume-id vol-0123456789abcdef0 \
  --description "Application backup"
```

The volume ID is illustrative.

For application data, coordinate consistency before initiating the snapshot. AWS recommends pausing writes where necessary to obtain appropriate consistency. 

[image](https://www.google.com/s2/favicons?domain=https://docs.aws.amazon.com\&sz=32)

Amazon EBS



### 8.4 Check snapshot status

```
aws ec2 describe-snapshots \
  --owner-ids self
```

A snapshot request returning a snapshot ID means the operation was initiated. It does not necessarily mean the snapshot has completed successfully.

### 8.5 Multi-volume snapshots

If an EC2 application uses multiple EBS volumes, AWS supports coordinated multi-volume snapshot operations for crash-consistent captures.

This can avoid time differences between independently created volume snapshots. It is still important to distinguish multi-volume crash consistency from application-level consistency. 

[image](https://www.google.com/s2/favicons?domain=https://docs.aws.amazon.com\&sz=32)

AWS Backup+1



### 8.6 Restore an EBS snapshot

A typical recovery operation:

```
Select recovery snapshot
          |
          v
Create new EBS volume
          |
          v
Attach to compatible EC2 instance
          |
          v
Inspect block device and filesystem
          |
          v
Mount to isolated recovery directory
          |
          v
Validate data and application
```

Example volume creation:

```
aws ec2 create-volume \
  --snapshot-id snap-0123456789abcdef0 \
  --availability-zone ap-south-1a \
  --volume-type gp3
```

Identifiers and Availability Zone are illustrative.

A newly restored EBS volume must be used in the appropriate Availability Zone and configured according to the application's requirements.

### 8.7 EBS snapshot limitations

EBS snapshots do not automatically include every dependency required to recover an application.

You may also need:

- EC2 launch configuration.
- IAM roles.
- Network settings.
- Secrets.
- Database credentials.
- AMI details.
- User data and systemd configuration.
- Application compatibility.
- External DNS or load-balancer configuration.

**Restoring a volume is not the same as restoring a functioning service.**

## 9. AWS S3 backups

Amazon S3 is object storage commonly used to store application data, backup archives, and recovery artifacts.

### 9.1 Upload a backup

Assume you've already created a tested archive:

```
aws s3 cp \
  /srv/backups/app-backup.tar.gz \
  s3://YOUR-BACKUP-BUCKET/linux/app-backup.tar.gz
```

For production, prefer unique backup object names or a controlled versioning strategy instead of blindly overwriting the same object.

### 9.2 Restore from S3

```
aws s3 cp \
  s3://YOUR-BACKUP-BUCKET/linux/app-backup.tar.gz \
  /srv/restore/app-backup.tar.gz
```

Then verify the archive before extracting it into a restricted recovery location.

### 9.3 S3 Versioning

Versioning retains multiple versions of an object, helping recover from certain accidental overwrites or deletions.

It is useful, but not sufficient alone to protect against every destructive action or compromised administrator.

AWS documents S3 Versioning as a way to retain multiple variants of the same object. 

[image](https://www.google.com/s2/favicons?domain=https://docs.aws.amazon.com\&sz=32)

Amazon Simple Storage Service



### 9.4 S3 Object Lock

S3 Object Lock can prevent deletion or overwriting of protected object versions during configured retention periods.

Object Lock works with S3 Versioning, and retention behavior depends on the chosen mode and policy. 

[image](https://www.google.com/s2/favicons?domain=https://docs.aws.amazon.com\&sz=32)

Amazon Simple Storage Service



### 9.5 S3 security practices

For backup buckets:

- Block unnecessary public access.
- Use least-privilege IAM permissions.
- Encrypt objects at rest.
- Restrict deletion permissions.
- Enable versioning where appropriate.
- Use immutable retention for critical copies.
- Monitor access and configuration changes.
- Protect the encryption keys.
- Retain backup copies separately from production identities.

### 9.6 Understanding `aws s3 sync`

Example:

```
aws s3 sync /srv/backups/ s3://YOUR-BUCKET/backups/
```

Synchronization copies eligible objects based on the command's comparison behavior.

If you add options such as `--delete`, source-side deletion can lead to destination-side deletion.

For backup storage, use a retention-aware design rather than relying on a mirror alone.

## 10. AWS Backup — Centralized cloud backup management

AWS Backup provides centrally managed backup plans, backup vaults, retention, supported resource selection, and recovery workflows.

### 10.1 Key components

| Component           | Responsibility                                 |
| ------------------- | ---------------------------------------------- |
| Backup plan         | Schedule and lifecycle configuration           |
| Backup rule         | Recovery point creation and retention settings |
| Resource assignment | Select resources to protect                    |
| Backup vault        | Store and manage recovery points               |
| Recovery point      | A particular recoverable backup                |
| Restore job         | Recover a resource from a selected point       |
| Restore testing     | Test supported restoration workflows           |
| Vault Lock          | Enforce supported backup retention controls    |

Support varies by AWS service, Region, and feature. Verify specific capabilities before designing a policy. 

[image](https://www.google.com/s2/favicons?domain=https://docs.aws.amazon.com\&sz=32)

AWS Backup



### 10.2 Example backup policy

For a production application:

| Policy component | Example                                 |
| ---------------- | --------------------------------------- |
| Backup schedule  | Daily                                   |
| Retention        | 35 days                                 |
| Recovery testing | Monthly                                 |
| Offsite copy     | Separate AWS account or Region          |
| Immutability     | Protected vault where required          |
| Monitoring       | Failed jobs and missing recovery points |

This is an illustrative policy. Actual retention must reflect RPO, compliance, business value, and cost.

### 10.3 Vault Lock

AWS Backup Vault Lock offers supported controls for enforcing retention, including a compliance mode with strong immutability guarantees after its lock takes effect.

Because these restrictions can be irreversible for retained recovery points, test the configuration and retention policy carefully. 

[image](https://www.google.com/s2/favicons?domain=https://docs.aws.amazon.com\&sz=32)

AWS Backup



### 10.4 Logically air-gapped vaults

AWS Backup also provides logically air-gapped vault capabilities for supported resources and recovery architectures.

These vaults can support protected recovery copies and cross-account recovery designs. 

[image](https://www.google.com/s2/favicons?domain=https://docs.aws.amazon.com\&sz=32)

AWS Backup



### 10.5 Restore testing

AWS Backup supports automated restore testing for certain resource types.

Restore testing can help demonstrate whether recovery points can be used to provision recoverable resources, although application-level correctness still needs appropriate validation. 

[image](https://www.google.com/s2/favicons?domain=https://docs.aws.amazon.com\&sz=32)

AWS Backup



**Production recommendation:** Use automated, centrally enforced backup policies for important AWS infrastructure, but treat recovery testing and application verification as separate requirements.

## 11. Backup automation using Bash and systemd

A good backup script should:

1. Validate its source and destination.
2. Prevent overlapping execution.
3. Create a uniquely named backup.
4. Restrict access to backup data.
5. Verify archive integrity.
6. Publish it to protected storage.
7. Exit nonzero when required operations fail.
8. Record completion for monitoring.

### 11.1 Production-style file backup script

This example targets a **static application data directory**. It is not safe to assume a live database directory can be archived consistently using ordinary `tar`.

Create:

```
sudo nano /usr/local/sbin/file-backup.sh
```

```
#!/usr/bin/env bash
set -Eeuo pipefail

SOURCE="${BACKUP_SOURCE:-/srv/appdata}"
DEST="${BACKUP_DEST:-/srv/backups}"
BUCKET="${BACKUP_BUCKET:?BACKUP_BUCKET is required}"

umask 077

log() {
    printf '[%s] %s\n' "$(date -u +%FT%TZ)" "$*" >&2
}

[[ -d "$SOURCE" ]] || {
    log "ERROR: source directory missing"
    exit 1
}

mkdir -p "$DEST"

exec 9>"$DEST/.backup.lock"

if ! flock -n 9; then
    log "ERROR: backup already running"
    exit 1
fi

TIMESTAMP="$(date -u +%Y%m%dT%H%M%SZ)"
HOST="$(hostname -s)"
BASE="${HOST}-${TIMESTAMP}"

ARCHIVE="$DEST/$BASE.tar.gz"
TEMP="$ARCHIVE.partial"

cleanup() {
    rm -f -- "$TEMP"
}
trap cleanup EXIT

log "Starting backup"

tar -czf "$TEMP" \
    -C "$(dirname "$SOURCE")" \
    "$(basename "$SOURCE")"

gzip -t "$TEMP"
tar -tzf "$TEMP" >/dev/null

mv -- "$TEMP" "$ARCHIVE"

sha256sum "$ARCHIVE" > "$ARCHIVE.sha256"

log "Uploading backup"

aws s3 cp "$ARCHIVE" \
  "s3://$BUCKET/linux/$HOST/$(basename "$ARCHIVE")"

aws s3 cp "$ARCHIVE.sha256" \
  "s3://$BUCKET/linux/$HOST/$(basename "$ARCHIVE.sha256")"

log "Backup uploaded successfully"
```

### 11.2 Important limitations

This script demonstrates several good practices, but a production implementation should additionally address:

- Consistent source snapshots for changing data.
- Hostname/time-based filename collisions.
- Backup manifest and source inventory.
- Object-level encryption requirements.
- Remote checksum verification.
- Monitoring and alerting.
- Safe retention management.
- Backup completeness.
- Cloud credential availability.
- Application-level restore tests.

A successful `aws s3 cp` call alone does not prove that a complete recovery is possible.

### 11.3 Create a systemd service

```
[Unit]
Description=Application file backup

[Service]
Type=oneshot
Environment=BACKUP_SOURCE=/srv/appdata
Environment=BACKUP_DEST=/srv/backups
Environment=BACKUP_BUCKET=my-protected-backup-bucket
ExecStart=/usr/local/sbin/file-backup.sh
TimeoutStartSec=1h
```

Use a dedicated service user where file access and AWS permissions allow.

On EC2, an IAM role with narrowly scoped S3 permissions is preferable to storing long-lived AWS credentials in the script.

### 11.4 Schedule the backup

Create:

```
/etc/systemd/system/file-backup.timer
```

```
[Unit]
Description=Daily file backup timer

[Timer]
OnCalendar=*-*-* 02:00:00
Persistent=true
RandomizedDelaySec=10min
Unit=file-backup.service

[Install]
WantedBy=timers.target
```

### 11.5 Enable and test

```
sudo systemctl daemon-reload
```

```
sudo systemctl enable --now file-backup.timer
```

Run manually on a disposable instance:

```
sudo systemctl start file-backup.service
```

Inspect:

```
sudo systemctl status file-backup.service
sudo journalctl -u file-backup.service -n 100
```

Verify the uploaded objects and run an isolated restore test.

## 12. Restore procedures — From backup to working application

A restore is not complete when the archive has been extracted.

You must recover the correct files, ownership, permissions, dependencies, configuration, and application state.

### 12.1 Safe file restore workflow

```
Identify incident and recovery point
                 |
                 v
Retrieve protected backup
                 |
                 v
Verify integrity and authenticity
                 |
                 v
Restore into isolated location
                 |
                 v
Verify files and permissions
                 |
                 v
Test application functionality
                 |
                 v
Approve recovery or cutover
                 |
                 v
Monitor restored system
```

### 12.2 Example restore lab

Download the correct backup to an isolated environment:

```
mkdir -p ~/restore-lab
```

```
aws s3 cp \
  s3://YOUR-BUCKET/linux/HOST/backup.tar.gz \
  ~/restore-lab/backup.tar.gz
```

Inspect contents before extraction:

```
tar -tzf ~/restore-lab/backup.tar.gz
```

Create an extraction directory:

```
mkdir -p ~/restore-lab/extracted
```

Extract:

```
tar -xzf ~/restore-lab/backup.tar.gz \
  -C ~/restore-lab/extracted
```

Do not extract an untrusted archive as root into a production filesystem. Malicious or unexpected paths, links, and metadata require careful handling.

### 12.3 Validate restored data

Verification should include:

| Check                | Example                                   |
| -------------------- | ----------------------------------------- |
| File existence       | Required files present                    |
| Data integrity       | Expected checksums or records             |
| Permissions          | Correct owner, group, mode, ACL           |
| Configuration        | No incorrect environment-specific values  |
| Application startup  | Services start successfully               |
| Database correctness | Important queries and constraints succeed |
| Health checks        | Application endpoints respond             |
| Security             | No unexpected privileged access           |
| Recovery timing      | Actual duration meets RTO                 |

### 12.4 Restore strategies

**In-place restore** replaces data in the existing environment.

Advantages: may be simpler and cheaper.

Risks: can overwrite useful evidence or surviving data; rollback may be difficult.

**Side-by-side restore** creates a separate environment and switches traffic after validation.

Advantages: safer testing, clearer rollback, less chance of overwriting surviving data.

Costs: additional infrastructure and cutover complexity.

For critical production systems, side-by-side recovery is often preferable where architecture permits.

## 13. Disaster Recovery (DR)

A disaster recovery plan addresses how to restore business operations when primary infrastructure is unavailable.

### 13.1 Common disaster recovery strategies

| Strategy           | Cost                                  | Recovery characteristics                          |
| ------------------ | ------------------------------------- | ------------------------------------------------- |
| Backup and restore | Generally lower                       | Requires infrastructure and data restoration      |
| Pilot light        | Intermediate                          | Critical foundational components remain available |
| Warm standby       | Higher                                | Reduced-capacity environment is already operating |
| Active-active      | Generally highest complexity and cost | Multiple operating environments serve workloads   |

Actual cost, recovery time, and complexity depend on workload architecture.

### 13.2 Example AWS DR architecture

```
                PRIMARY AWS REGION
                         |
                  Application + DB
                         |
                Backups / snapshots
                         |
             Protected copy and replication
                         |
                         v
                RECOVERY AWS REGION
                         |
              Recovery storage and images
                         |
               Infrastructure as Code
                         |
                  Recovery application
                         |
                     DR validation
```

### 13.3 What must a DR plan contain?

A complete plan defines:

- Incident declaration authority.
- Recovery objectives.
- Inventory of protected services.
- Backup locations and credentials.
- Dependency recovery order.
- Networking, DNS and certificate requirements.
- Recovery infrastructure.
- Data validation.
- Traffic cutover.
- Communications.
- Rollback or failback.
- Testing and evidence retention.

### 13.4 Avoid hidden recovery dependencies

Consider a disaster where the primary AWS account is compromised.

Even if backups exist in a different account, recovery may fail if:

- The encryption key is unavailable.
- Only compromised identities can restore data.
- DNS access is lost.
- Container images are missing.
- Infrastructure code is unavailable.
- Required secrets were not protected.
- No one has tested cross-account recovery.

A DR design must protect **the ability to recover**, not merely the data copies.

## 14. Backup security and ransomware protection

Backups are attractive targets because deleting them can prevent an organization from recovering after an attack.

### 14.1 The 3-2-1 backup principle

A widely used guideline is:

- **3** copies of important data, counting production.
- **2** types of storage media or independent storage systems.
- **1** offsite copy.

Modern implementations often add immutability and automatic restore verification.

### 14.2 Backup security controls

| Control                      | Benefit                                          |
| ---------------------------- | ------------------------------------------------ |
| Encryption at rest           | Protects stored backup confidentiality           |
| Encryption in transit        | Protects transferred data                        |
| Separate backup account      | Reduces shared administrative exposure           |
| Immutable retention          | Restricts backup deletion or alteration          |
| Least-privilege IAM          | Limits who can create, delete or restore         |
| MFA for sensitive operations | Reduces credential compromise risk               |
| Restore testing              | Detects unusable recovery points                 |
| Monitoring                   | Detects missing backups and suspicious deletions |

### 14.3 Why immutability matters

If an attacker compromises a production server, ordinary writable backups stored with the same privileges may also be destroyed.

Immutable backups restrict modification or deletion during a defined protection period.

However, immutability alone does not guarantee recovery. Access to encryption keys, recovery credentials, and functioning recovery infrastructure must also be preserved.

## 15. Monitoring backup success

A production backup system must monitor more than job exit codes.

### 15.1 Important metrics

| Metric                 | Reason                                       |
| ---------------------- | -------------------------------------------- |
| Last attempted backup  | Identify whether the scheduler ran           |
| Last successful backup | Detect missing recovery points               |
| Backup duration        | Detect slowing operations                    |
| Backup size            | Detect unexpectedly small or large artifacts |
| Backup age             | Measure recovery-point freshness             |
| Transfer failures      | Detect destination availability issues       |
| Verification results   | Detect archive corruption                    |
| Restore test result    | Confirm recoverability                       |
| Actual recovery time   | Measure RTO performance                      |

### 15.2 Example monitoring decision

Suppose the policy requires a successful daily backup.

If the most recent successful backup is 36 hours old, the system should raise an alert even if the scheduler is currently healthy.

**A successful scheduler is not proof of a successful backup.**

### 15.3 Suggested alert categories

| Alert                                             | Severity example |
| ------------------------------------------------- | ---------------- |
| Scheduled job did not run                         | Warning          |
| Backup failed repeatedly                          | Critical         |
| Last successful backup exceeds RPO-related policy | Critical         |
| Backup artifact unexpectedly empty                | Critical         |
| Restore test failed                               | Critical         |
| Backup storage nearing capacity                   | Warning          |
| Backup retention policy changed unexpectedly      | Security alert   |

## 16. Production troubleshooting scenarios

### Scenario 1 — Backup succeeded but restore fails

**Symptoms:** Archive exists and passes a basic integrity check, but the application cannot start after restoration.

Possible causes include missing configuration, incorrect permissions, incomplete database backup, incompatible software versions, or unavailable secrets.

**Resolution:** Restore to an isolated environment and identify the first failed application dependency.

**Prevention:** Include application startup and functional checks in periodic restore tests.

### Scenario 2 — `rsync` accidentally deletes files

**Symptoms:** Files disappear from the backup destination after a synchronization job.

Likely cause: a mirroring operation used `--delete`.

**Resolution:** Recover the deleted files from a historical backup, versioned object, or immutable copy.

**Prevention:** Use versioned backup sets and require review of destructive synchronization operations.

### Scenario 3 — EBS snapshot completes but database is inconsistent

**Symptoms:** The filesystem mounts successfully, but the database reports recovery errors.

Possible cause: snapshot taken without sufficient application coordination.

**Resolution:** Use an appropriate database-aware backup or recovery procedure.

**Prevention:** Test application-consistent recovery rather than relying only on block-level snapshot success.

### Scenario 4 — S3 upload fails

Check network connectivity and AWS identity:

```
aws sts get-caller-identity
```

Verify the intended bucket, IAM permissions, KMS permissions, and relevant network path.

Do not print credentials or sensitive environment variables while debugging.

### Scenario 5 — Backup destination is full

Inspect capacity:

```
df -h
df -i
```

Investigate retention and backup growth.

Avoid deleting recent recovery points indiscriminately. Validate minimum retention and protected-copy requirements first.

### Scenario 6 — Recovery takes longer than expected

Possible causes:

- Slow download or storage restoration.
- Large database replay operations.
- Missing infrastructure automation.
- Manual approval delays.
- Application dependency recovery.
- Insufficient available compute capacity.

**Prevention:** Measure complete recovery time during regular drills and improve the actual bottlenecks.

## 17. Hands-on backup and restore labs

These labs are designed for disposable Linux virtual machines or test AWS resources. Use synthetic data and isolate restores from production.

### Lab 1 — Backup fundamentals

- Explain backups vs snapshots vs replication
- Calculate RPO and RTO for a scenario
- Compare full, incremental and differential
- Design a basic retention policy
- Identify critical application data

### Lab 2 — tar backups

- Create a test data directory
- Archive files using tar
- Inspect archive contents
- Generate and verify a SHA-256 checksum
- Restore and compare files

### Lab 3 — rsync

- Install rsync
- Synchronize a test directory
- Understand trailing slash behavior
- Run a dry-run synchronization
- Demonstrate why --delete can be dangerous

### Lab 4 — Database backups

- Create a disposable database
- Generate a logical backup
- Inspect backup contents
- Restore into a separate test database
- Validate restored application data

### Lab 5 — EBS snapshots

- Identify a disposable EBS volume
- Create an EBS snapshot
- Inspect snapshot status
- Restore a new EBS volume
- Validate recovered files

### Lab 6 — S3 protection

- Create or identify a protected test bucket
- Upload a backup artifact
- Verify the uploaded object
- Download into an isolated restore directory
- Review Versioning and Object Lock

### Lab 7 — Backup automation

- Write a backup script with error handling
- Prevent concurrent execution using flock
- Create a systemd service
- Schedule a timer
- Inspect logs and successful completion

### Lab 8 — Security and retention

- Review backup IAM permissions
- Inspect encryption configuration
- Design a separate-account backup copy
- Document protected retention requirements
- Validate credential and key recovery paths

### Lab 9 — Disaster recovery

- Choose a failure scenario
- Write an RPO/RTO-based recovery plan
- Restore infrastructure and application data
- Measure actual recovery time
- Document validation and failback steps

### Lab 10 — Final capstone

- Implement automated file and database backups
- Protect recovery copies off-host
- Monitor backup freshness
- Perform a full isolated application restore
- Write a production recovery runbook

## 18. Backup and restore interview questions

Use these questions to review the preceding chapters.

1. What is the difference between backup and replication?

2. What is RPO?

3. What is RTO?

4. What is a full backup?

5. What is an incremental backup?

6. What is a differential backup?

7. Why is rsync not automatically a complete backup solution?

8. What is the purpose of tar?

9. Why must database backups be application-aware?

10. What is PostgreSQL WAL?

11. What is point-in-time recovery?

12. What is a crash-consistent snapshot?

13. Does an EBS snapshot automatically guarantee application consistency?

14. How do you restore EBS data?

15. What is S3 Versioning?

16. What is S3 Object Lock?

17. What is AWS Backup Vault Lock?

18. Why use cross-account backups?

19. What is the 3-2-1 backup principle?

20. How do you detect a missed backup?

21. How do you verify a backup?

22. What is a disaster recovery drill?

23. What is immutable backup storage?

24. What is the difference between pilot light and warm standby?

25. What should a backup incident runbook contain?

## 19. Essential command reference

| Category             | Commands                                          |
| -------------------- | ------------------------------------------------- |
| File archive         | `tar -czf`, `tar -xzf`, `tar -tzf`                |
| Archive verification | `gzip -t`, `sha256sum -c`                         |
| File synchronization | `rsync -av`, `rsync --dry-run`                    |
| PostgreSQL           | `pg_dump`, `pg_restore`, `pg_basebackup`          |
| MySQL                | `mysqldump`, `mysql`                              |
| EBS snapshots        | `aws ec2 create-snapshot`, `describe-snapshots`   |
| EBS recovery         | `aws ec2 create-volume`                           |
| S3 upload            | `aws s3 cp`, `aws s3 sync`                        |
| AWS identity         | `aws sts get-caller-identity`                     |
| Scheduling           | `systemctl list-timers`, `systemctl enable --now` |
| Job locking          | `flock`                                           |
| Logging              | `journalctl -u SERVICE`                           |
| Disk capacity        | `df -h`, `df -i`                                  |
| Device inspection    | `lsblk -f`, `findmnt`                             |

## 20. Final capstone — Production Backup & Disaster Recovery for an AWS Application

### Project goal

Design a recoverable architecture for a Python/Django application running on AWS EC2 with PostgreSQL and user-uploaded files.

### Reference architecture

```
                      GitHub
                 Application code
                         |
                   CI/CD pipeline
                         |
                  AWS EC2 instance
                         |
           +-------------+-------------+
           |             |             |
       Django app     PostgreSQL     User uploads
           |             |             |
           |         DB backup      File backup
           |             |             |
           +-------------+-------------+
                         |
                Automated verification
                         |
                 Protected backup storage
                         |
           +-------------+-------------+
           |                           |
       Primary copy              Offsite copy
           |                           |
           +-------------+-------------+
                         |
                 Recovery environment
                         |
            Restore database + user files
                         |
                Deploy application
                         |
                Verify business functions
                         |
                   Recovery report
```

### Required project deliverables

| Deliverable     | Acceptance criterion                                       |
| --------------- | ---------------------------------------------------------- |
| Backup policy   | Documented RPO, RTO, schedules and retention               |
| Database backup | Can restore a usable database                              |
| File backup     | Can restore required application files                     |
| AWS protection  | Protected off-host recovery copies                         |
| Automation      | Backups run without manual execution                       |
| Monitoring      | Failures and stale recovery points trigger alerts          |
| Security        | Least-privilege access, encryption and deletion protection |
| Restore runbook | Repeatable, documented recovery steps                      |
| DR exercise     | Application functions in an isolated recovery environment  |
| Recovery report | Actual data loss and recovery duration measured            |

### Example recovery acceptance test

Your recovered application should be able to:

1. Start using the correct application version.
2. Connect to the restored database.
3. Authenticate an authorized test user.
4. Retrieve previously uploaded files.
5. Read important application records.
6. Create and update disposable test records.
7. Pass its health checks.
8. Demonstrate that the recovery point meets the required RPO.
9. Demonstrate that the elapsed recovery time meets the required RTO.
10. Produce evidence of the successful restore test.

**Key engineering principle:** Backups protect data only when they are secure, complete, sufficiently recent, and demonstrably restorable. Recovery readiness—not backup creation—is the real measure of success.

**Next module: Module 25 — Linux Troubleshooting & Incident Response** — integrating processes, networking, filesystems, memory, kernel, services, logs, security and recovery skills to investigate production incidents end to end.
