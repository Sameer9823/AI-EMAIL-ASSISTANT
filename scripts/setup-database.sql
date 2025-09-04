-- AI Email Assistant Database Schema
-- This script sets up the core tables for email management and AI analysis

-- Create emails table to store incoming support emails
CREATE TABLE IF NOT EXISTS emails (
    id SERIAL PRIMARY KEY,
    sender_email VARCHAR(255) NOT NULL,
    subject TEXT NOT NULL,
    body TEXT NOT NULL,
    received_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    priority VARCHAR(20) DEFAULT 'normal' CHECK (priority IN ('urgent', 'normal', 'low')),
    sentiment VARCHAR(20) DEFAULT 'neutral' CHECK (sentiment IN ('positive', 'negative', 'neutral')),
    category VARCHAR(50),
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'responded', 'archived')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create email_analysis table to store AI analysis results
CREATE TABLE IF NOT EXISTS email_analysis (
    id SERIAL PRIMARY KEY,
    email_id INTEGER REFERENCES emails(id) ON DELETE CASCADE,
    extracted_info JSONB, -- Store contact details, requirements, etc.
    keywords TEXT[], -- Array of extracted keywords
    urgency_score DECIMAL(3,2), -- 0.00 to 1.00 urgency score
    sentiment_score DECIMAL(3,2), -- -1.00 to 1.00 sentiment score
    analysis_timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create ai_responses table to store generated responses
CREATE TABLE IF NOT EXISTS ai_responses (
    id SERIAL PRIMARY KEY,
    email_id INTEGER REFERENCES emails(id) ON DELETE CASCADE,
    generated_response TEXT NOT NULL,
    response_type VARCHAR(50) DEFAULT 'auto', -- 'auto', 'template', 'custom'
    confidence_score DECIMAL(3,2), -- 0.00 to 1.00 confidence in response quality
    is_sent BOOLEAN DEFAULT FALSE,
    generated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    sent_at TIMESTAMP NULL
);

-- Create email_filters table for managing filter rules
CREATE TABLE IF NOT EXISTS email_filters (
    id SERIAL PRIMARY KEY,
    filter_name VARCHAR(100) NOT NULL,
    subject_keywords TEXT[], -- Keywords to match in subject
    sender_patterns TEXT[], -- Email patterns to match
    body_keywords TEXT[], -- Keywords to match in body
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_emails_received_at ON emails(received_at DESC);
CREATE INDEX IF NOT EXISTS idx_emails_status ON emails(status);
CREATE INDEX IF NOT EXISTS idx_emails_priority ON emails(priority);
CREATE INDEX IF NOT EXISTS idx_emails_sender ON emails(sender_email);
CREATE INDEX IF NOT EXISTS idx_email_analysis_email_id ON email_analysis(email_id);
CREATE INDEX IF NOT EXISTS idx_ai_responses_email_id ON ai_responses(email_id);

-- Insert default filter rules for support emails
INSERT INTO email_filters (filter_name, subject_keywords, sender_patterns, body_keywords) VALUES
('Support Requests', ARRAY['support', 'help', 'issue', 'problem', 'bug'], ARRAY['%'], ARRAY['support', 'help', 'assistance']),
('Urgent Issues', ARRAY['urgent', 'critical', 'emergency', 'asap', 'immediately'], ARRAY['%'], ARRAY['urgent', 'critical', 'cannot access', 'down', 'broken']),
('General Queries', ARRAY['query', 'question', 'inquiry', 'ask'], ARRAY['%'], ARRAY['question', 'how to', 'can you', 'please explain']),
('Feature Requests', ARRAY['request', 'feature', 'enhancement', 'suggestion'], ARRAY['%'], ARRAY['request', 'feature', 'add', 'implement', 'suggestion']);
