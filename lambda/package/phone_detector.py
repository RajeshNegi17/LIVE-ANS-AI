def crop_phone_from_image(base64_image):
    # Claude Bedrock is smart enough to ignore phone screens.
    # No image processing needed, return the base64 image unchanged.
    return base64_image