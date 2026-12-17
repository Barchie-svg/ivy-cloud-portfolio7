# CloudFolio 2.0 — AWS Serverless Portfolio

A cloud engineering and cybersecurity portfolio built by **Ivy Barchebo**. The project uses a static frontend hosted on Amazon S3 and an AWS serverless backend powered by API Gateway, Lambda, DynamoDB and CloudWatch.

## Project Overview

CloudFolio 2.0 demonstrates how a static portfolio can integrate with AWS serverless services to receive, validate and securely store contact form submissions without managing traditional web servers.

## Implemented Features

- **Responsive Portfolio:** HTML5, CSS3 and JavaScript interface designed for desktop, tablet and mobile.
- **Interactive AWS Architecture Visualizer:** Displays the flow of requests between the website and AWS services.
- **Serverless Contact Form:** Sends contact submissions through API Gateway to AWS Lambda.
- **DynamoDB Storage:** Saves contact messages in an Amazon DynamoDB table named `contact-messages`.
- **Input Validation:** Checks required fields, email format and message length before saving submissions.
- **Error Handling:** Returns appropriate responses for successful requests, invalid submissions and database failures.
- **Least-Privilege IAM:** Uses a dedicated Lambda execution role with permission to perform only `dynamodb:PutItem` on the specified DynamoDB table.
- **CloudWatch Logging:** Records Lambda execution information and errors.

## Technologies Used

### Frontend
- HTML5
- CSS3
- Vanilla JavaScript
- Fetch API

### AWS Cloud Services
- **Amazon S3:** Hosts the static portfolio website.
- **Amazon API Gateway:** Receives HTTP POST requests from the contact form.
- **AWS Lambda:** Processes and validates contact form submissions.
- **Amazon DynamoDB:** Stores submitted contact messages.
- **AWS IAM:** Controls Lambda permissions using least-privilege access.
- **Amazon CloudWatch:** Provides execution logs and monitoring.

## AWS Architecture

```mermaid
flowchart LR
  A["Visitor Browser"] --> B["Amazon S3 Website"]
  A --> C["Amazon API Gateway"]
  C --> D["AWS Lambda"]
  D --> E["Amazon DynamoDB"]
  D --> F["Amazon CloudWatch Logs"]
```

### How the Contact Form Works

1. A visitor opens the portfolio hosted on Amazon S3.
2. The visitor completes the contact form.
3. JavaScript validates the form and sends a JSON POST request to API Gateway.
4. API Gateway invokes the `CloudFolioContactFunction` Lambda function.
5. Lambda validates the submitted name, email and message.
6. Valid submissions are saved to the `contact-messages` DynamoDB table.
7. The website displays a success message or an appropriate error message.

## DynamoDB Configuration

**Table:** `contact-messages`

**Partition key:** `id` (String)

The table stores the following attributes:

| Attribute | Description |
|---|---|
| `id` | Unique identifier generated using UUID |
| `name` | Sender's name |
| `email` | Sender's email address |
| `message` | Contact message |
| `createdAt` | UTC timestamp of submission |

The table uses on-demand capacity.

## IAM Least-Privilege Security

A dedicated execution role named `CloudFolioContactLambdaRole` is assigned to the Lambda function.

The role includes:
- `AWSLambdaBasicExecutionRole` for CloudWatch logging.
- An inline policy named `CloudFolioDynamoDBPutItemOnly`.

The inline policy grants only the `dynamodb:PutItem` action on the specific `contact-messages` table ARN.

This follows the principle of least privilege by limiting the Lambda function's database access to the operation it requires.

## Input Validation and Testing

The Lambda function handles:

- Missing or empty required fields.
- Invalid email addresses.
- Messages exceeding 2,000 characters.
- Invalid JSON request bodies.
- DynamoDB permission or database failures.

### Test Results

| Test | Expected response | Result |
|---|---|---|
| Valid contact submission | HTTP 200 | Passed |
| Missing required fields | HTTP 400 | Passed |
| Invalid email address | HTTP 400 | Passed |
| Database permission failure | HTTP 500 with friendly error | Passed |

The successful submission test also confirmed that contact messages were saved in DynamoDB.

## Project Structure

```text
.
├── index.html
├── style.css
├── script.js
├── README.md
└── portfolio.zip
```

## Live Website

[CloudFolio 2.0 — Live Portfolio](http://ivy-cloudfolio-2026.s3-website.eu-north-1.amazonaws.com)

## Future Improvements

- Add backend honeypot verification and API Gateway throttling.
- Configure CloudFront, Route 53 and HTTPS with a custom domain.
- Implement automated deployment using GitHub Actions and IAM OIDC.
- Add email notifications using Amazon SES or SNS.

## Screenshots

Add project screenshots to a `screenshots/` folder before final submission:

- `hero-desktop.png` — Portfolio homepage.
- `projects-architecture.png` — AWS architecture visualizer.
- `contact-success.png` — Successful contact form submission.
- `dynamodb-records.png` — Saved contact messages in DynamoDB.
- `iam-policy.png` — Least-privilege IAM policy.
- `lambda-tests.png` — Lambda validation and error-handling test results.

---

**Project:** CloudFolio 2.0  
**Developer:** Ivy Barchebo  
**AWS Region:** Europe (Stockholm) — `eu-north-1`

## Cloud Architecture

```mermaid
flowchart TD
    U[User Browser] -->|HTTPS| CF[Amazon CloudFront]
    CF --> S3[Amazon S3 Static Website]

    U -->|Contact Form| API[Amazon API Gateway]
    API --> L[AWS Lambda]
    L --> DB[(Amazon DynamoDB)]

    GH[GitHub Repository] --> GA[GitHub Actions]
    GA -->|AWS IAM Credentials| S3
    GA -.->|Cache Invalidation - Pending| CF
```

## Deployment

CloudFolio uses GitHub Actions to automate deployments.

- Trigger: Push to the main branch.
- Deployment target: Amazon S3.
- AWS region: eu-north-1.
- IAM deployment user: github-deployer.
- Credentials are stored in GitHub repository secrets.

## Technologies Used

- HTML, CSS and JavaScript
- Amazon S3
- Amazon CloudFront
- AWS Lambda
- Amazon API Gateway
- Amazon DynamoDB
- GitHub Actions

## Setup

1. Clone this repository.
2. Configure the AWS resources.
3. Configure GitHub repository secrets:
   - AWS_ACCESS_KEY_ID
   - AWS_SECRET_ACCESS_KEY
4. Push changes to main.
5. GitHub Actions automatically synchronizes website files to S3.

## Cleanup Checklist

When the project is no longer needed, remove:

- [ ] CloudFront distribution
- [ ] API Gateway API
- [ ] Lambda function
- [ ] DynamoDB table
- [ ] S3 bucket and website files
- [ ] GitHub deployment IAM user
- [ ] IAM access keys and custom policy
- [ ] GitHub repository secrets

Check AWS Billing after cleanup and confirm the budget alert remains active.
## Week 4: CloudFront, CI/CD and Cloud Architecture

### Architecture Diagram

```mermaid
flowchart TD
    A[User Browser] -->|HTTPS| B[Amazon CloudFront]
    B --> C[Amazon S3 Website Bucket]

    A -->|Contact Form| D[Amazon API Gateway]
    D --> E[AWS Lambda]
    E --> F[Amazon DynamoDB]

    G[GitHub Repository] --> H[GitHub Actions]
    H -->|S3 Sync| C
    H -->|Cache Invalidation| B
```

### Automated Deployment

GitHub Actions is configured to trigger whenever code is pushed to the `main` branch.

The workflow:
1. Checks out the GitHub repository.
2. Configures AWS credentials using GitHub repository secrets.
3. Synchronizes website files to the S3 bucket.
4. Is prepared to invalidate the CloudFront cache after distribution configuration.

### HTTPS Deployment Status

The CloudFolio website is hosted on Amazon S3.

CloudFront HTTPS deployment remains pending because AWS account suspension prevented the creation and verification of a CloudFront distribution.

### Security

- AWS credentials are stored as GitHub repository secrets.
- Deployment access should follow the principle of least privilege.
- A dedicated IAM deployment identity is planned.
- GitHub OIDC is a potential improvement.

### Cost Management and Cleanup

Resources requiring review and cleanup:

- CloudFront distribution.
- S3 bucket and stored objects.
- API Gateway.
- Lambda function.
- DynamoDB table.
- IAM deployment user and access keys.
- GitHub repository secrets.

AWS Billing and budget alerts should be reviewed before and after cleanup.

### CloudFront HTTPS Deployment – Pending

The CloudFolio website is successfully hosted on Amazon S3, and the serverless contact form is integrated with API Gateway, AWS Lambda and DynamoDB. Automated deployment through GitHub Actions was also configured and tested successfully.

The final CloudFront distribution and HTTPS configuration could not be completed because my AWS account was suspended during the account verification process. This prevented me from proceeding with CloudFront setup and cache invalidation testing.

The CloudFront configuration remains pending until AWS account access is restored.
