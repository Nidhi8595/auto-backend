import { NextResponse } from 'next/server'

export async function GET() {
  const spec = {
    openapi: '3.0.0',
    info: { title: 'AutoBackend API', version: '1.0.0',
            description: 'AI-generated backend API documentation' },
    servers: [{ url: '/api', description: 'Local' }],
    paths: {
      '/graphql': {
        post: {
          tags: ['GraphQL'],
          summary: 'Execute any query or mutation',
          requestBody: { required: true, content: { 'application/json': {
            schema: { type: 'object',
              required: ['query'],
              properties: {
                query:     { type: 'string', example: '{ users { id email } }' },
                variables: { type: 'object', example: {} },
              }
            }
          } } },
          responses: {
            '200': { description: 'GraphQL response with data or errors',
              content: { 'application/json': {
                schema: { type: 'object',
                  properties: { data: { type: 'object' }, errors: { type: 'array' } } }
              } }
            }
          }
        }
      },
      '/generate': {
        post: {
          tags: ['AI'],
          summary: 'Generate backend schema from natural language',
          requestBody: { required: true, content: { 'application/json': {
            schema: { type: 'object', required: ['prompt'],
              properties: {
                prompt: { type: 'string', minLength: 10, maxLength: 500,
                          example: 'Users, posts and comments for a blog' }
              }
            }
          } } },
          responses: {
            '200': { description: 'Generated schemas + Swagger spec' },
            '400': { description: 'Validation error (prompt too short/long)' },
            '500': { description: 'AI generation failed' },
          }
        }
      }
    }
  }
  return NextResponse.json(spec)
}