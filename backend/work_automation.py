"""Optional single-process or external scheduled job for V6 in-app release/reminders."""
import argparse,time
from database import SessionLocal
from work_v6 import run_automation

def once():
    with SessionLocal() as db:return run_automation(db)
if __name__=='__main__':
    parser=argparse.ArgumentParser();parser.add_argument('--loop',action='store_true');args=parser.parse_args()
    while True:
        once()
        if not args.loop:break
        time.sleep(30)
