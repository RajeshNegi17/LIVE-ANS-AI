import boto3
import json
from datetime import datetime

def save_qa_to_dynamodb(session_id, qa_list):
    """
    Saves the Q&A list to DynamoDB table 'qa-results'.
    Assumes table has partition key 'sessionId' and sort key 'timestamp'.
    """
    dynamodb = boto3.resource('dynamodb', region_name='us-east-1')  # Adjust region
    table = dynamodb.Table('qa-results')
    
    # Create item
    item = {
        'sessionId': session_id,
        'timestamp': datetime.utcnow().isoformat(),
        'qa_list': qa_list
    }
    
    # Put item
    table.put_item(Item=item)