"""Exercise the isolated suite and record route coverage without request bodies/secrets."""
import os
import json
import unittest
from pathlib import Path
from collections import defaultdict
import test_management_portal as isolated

observed=defaultdict(lambda:defaultdict(int))
@isolated.main.app.middleware('http')
async def observe_routes(request,call_next):
    response=await call_next(request)
    route=request.scope.get('route')
    if route:observed[(request.method,route.path)][str(response.status_code)]+=1
    return response

if __name__=='__main__':
    suite=unittest.defaultTestLoader.discover(str(Path(__file__).parent))
    result=unittest.TextTestRunner(verbosity=1).run(suite)
    inventory=[]
    for route in isolated.main.app.routes:
        if not getattr(route,'path','').startswith('/api/'):continue
        for method in sorted(getattr(route,'methods',[])):
            statuses=dict(observed.get((method,route.path),{}))
            inventory.append({'method':method,'path':route.path,'observedStatuses':statuses,'successful':any(code.startswith('2') for code in statuses)})
    target=Path(os.getenv('V5_COVERAGE_REPORT','tmp/v5-validation/backend-api-coverage.json'));target.parent.mkdir(parents=True,exist_ok=True)
    target.write_text(json.dumps({'testsRun':result.testsRun,'passed':result.wasSuccessful(),'httpApiMethods':len(inventory),'methodsExercised':sum(bool(row['observedStatuses']) for row in inventory),'successfulMethods':sum(row['successful'] for row in inventory),'routes':inventory},indent=2))
    raise SystemExit(0 if result.wasSuccessful() else 1)
