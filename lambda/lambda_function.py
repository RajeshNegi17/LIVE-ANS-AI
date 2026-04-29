import json
import base64
import boto3
from datetime import datetime
from phone_detector import crop_phone_from_image
from bedrock_caller import extract_questions_and_answers
from dynamo_saver import save_qa_to_dynamodb

dynamodb = boto3.resource('dynamodb', region_name='ap-south-1')
triggers_table = dynamodb.Table('qa-triggers')

CORS_HEADERS = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type,Authorization",
    "Access-Control-Allow-Methods": "OPTIONS,POST,GET"
}

def cors_response(status_code, body):
    return {
        'statusCode': status_code,
        'headers': CORS_HEADERS,
        'body': json.dumps(body)
    }


def lambda_handler(event, context):
    # Debug - log the full event
    print("Full event:", json.dumps(event))

    path = (
        event.get('path') or
        event.get('rawPath') or
        event.get('resource') or
        "/"
    )

    method = (
        event.get('httpMethod') or
        event.get('requestContext', {}).get('http', {}).get('method') or
        "GET"
    ).upper()

    print(f"Path: {path}, Method: {method}")

    # Handle OPTIONS for CORS
    if method == 'OPTIONS':
        return cors_response(200, {})

    try:
        if "/check-trigger" in path:
            return handle_check_trigger()
        elif "/clear-trigger" in path:
            return handle_clear_trigger()
        elif "/trigger" in path and method == 'POST':
            return handle_trigger(event)
        elif "/capture" in path and method == 'POST':
            return handle_capture(event)
        else:
            return cors_response(404, {'error': f'Route not found: {path}'})
    except Exception as e:
        print(f"Error: {str(e)}")
        return cors_response(500, {'error': str(e)})

def handle_capture(event):
    body = json.loads(event['body']) if 'body' in event else event
    session_id = body['session_id']
    image_base64 = body['image']

    # Skip image decoding and pass base64 straight through
    cropped_image = crop_phone_from_image(image_base64)
    
    # Extract questions and answers using Bedrock
    qa_list = extract_questions_and_answers(cropped_image)
    
    # Save to DynamoDB
    save_qa_to_dynamodb(session_id, qa_list)
    
    return {
        'statusCode': 200,
        'headers': CORS_HEADERS,
        'body': json.dumps({'message': 'Processed successfully'})
    }

def handle_check_trigger():
    try:
        response = triggers_table.get_item(Key={'trigger_id': 'latest'})
        item = response.get('Item')
        if item and item.get('status') == 'pending':
            trigger_status = 'pending'
        else:
            trigger_status = 'none'
    except:
        trigger_status = 'none'
    
    return {
        'statusCode': 200,
        'headers': CORS_HEADERS,
        'body': json.dumps({'trigger': trigger_status})
    }

def handle_clear_trigger():
    triggers_table.put_item(Item={
        'trigger_id': 'latest',
        'status': 'cleared',
        'timestamp': int(datetime.now().timestamp() * 1000)
    })
    return {
        'statusCode': 200,
        'headers': CORS_HEADERS,
        'body': json.dumps({'status': 'cleared'})
    }

def handle_trigger(event):
    body = json.loads(event['body']) if 'body' in event else {}
    session_id = body.get('session_id')
    if not session_id:
        return {
            'statusCode': 400,
            'headers': CORS_HEADERS,
            'body': json.dumps({'error': 'session_id required'})
        }
    
    triggers_table.put_item(Item={
        'trigger_id': 'latest',
        'status': 'pending',
        'timestamp': int(datetime.now().timestamp() * 1000),
        'session_id': session_id
    })
    return {
        'statusCode': 200,
        'headers': CORS_HEADERS,
        'body': json.dumps({'message': 'Trigger set'})
    }