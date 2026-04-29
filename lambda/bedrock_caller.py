import boto3
import json

def extract_questions_and_answers(base64_image):
    """
    Sends the phone-screen image base64 to AWS Bedrock Claude to extract questions and answers.
    Returns a JSON array of {question, answer} objects.
    """
    prompt = "Look at this laptop screen image. Find every question visible. For each question give a direct one-line answer only - no explanations, no extra words, just the answer. Return ONLY a JSON array: [{question: string, answer: string}]. Nothing else."

    messages = [
        {
            "role": "user",
            "content": [
                {
                    "type": "image",
                    "source": {
                        "type": "base64",
                        "media_type": "image/jpeg",
                        "data": base64_image
                    }
                },
                {
                    "type": "text",
                    "text": prompt
                }
            ]
        }
    ]

    client = boto3.client('bedrock-runtime', region_name='us-east-1')

    response = client.converse(
        modelId='model_id = "us.anthropic.claude-3-5-sonnet-20240620-v1:0"',
        messages=messages,
        inferenceConfig={
            'maxTokens': 1000,
            'temperature': 0.7
        }
    )

    response_text = response['output']['message']['content'][0]['text']

    try:
        qa_list = json.loads(response_text)
        return qa_list
    except json.JSONDecodeError:
        print(f"Failed to parse JSON: {response_text}")
        return []