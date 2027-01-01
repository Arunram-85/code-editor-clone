import subprocess, sys, json
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt

@csrf_exempt
def run_code(request):
    if request.method == 'POST':
        data = json.loads(request.body)
        code = data.get('code', '')
        language = data.get('language', '')

        if language != 'python':
            return JsonResponse({'output': 'Only Python runs from backend'})

        try:
            result = subprocess.run(
                [sys.executable, '-c', code],
                capture_output=True, text=True, timeout=5
            )
            output = result.stdout + result.stderr
            return JsonResponse({'output': output or 'Code ran successfully'})
        except subprocess.TimeoutExpired:
            return JsonResponse({'output': 'Error: Time limit exceeded'})
    return JsonResponse({'output': 'Invalid request'})