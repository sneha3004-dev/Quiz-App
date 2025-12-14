# Deployment Checklist

Follow this checklist to deploy your Quiz App to production.

## Pre-Deployment Checklist

### 1. Database Setup
- [ ] Run the database migration script (`scripts/001_create_tables.sql`)
- [ ] Verify all tables are created correctly
- [ ] Confirm Neon integration is properly connected
- [ ] Test database connection from your local environment

### 2. Environment Variables
- [ ] Set `JWT_SECRET` to a secure random string (required for production)
- [ ] Verify `DATABASE_URL` is set (should be automatic via Neon integration)
- [ ] Double-check all environment variables in the Vars section

**To generate a secure JWT_SECRET:**
\`\`\`bash
# Option 1: Using Node.js
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# Option 2: Using OpenSSL
openssl rand -hex 32
\`\`\`

### 3. Code Review
- [ ] Review all API routes for security vulnerabilities
- [ ] Ensure proper error handling in all endpoints
- [ ] Verify role-based access control is working
- [ ] Test authentication flow (login, logout, session management)

### 4. Testing
- [ ] Test teacher registration and login
- [ ] Test student registration and login
- [ ] Create a test question set with questions
- [ ] Take a test quiz as a student
- [ ] Verify teacher can view student attempts
- [ ] Test all CRUD operations (create, read, update, delete)

### 5. Security Review
- [ ] Passwords are properly hashed with bcrypt
- [ ] JWT tokens are secure and HTTP-only cookies are used
- [ ] SQL injection prevention (parameterized queries)
- [ ] XSS protection (React's built-in escaping + HTTP-only cookies)
- [ ] CSRF protection (SameSite cookies)
- [ ] Role-based authorization on all protected routes

## Deployment Steps

### Option 1: Deploy via v0 (Recommended)

1. **Click Publish Button**
   - Click the "Publish" button in the v0 interface
   - Select your Vercel account
   - Choose a project name
   - Deploy!

2. **Post-Deployment**
   - Verify deployment was successful
   - Test the production URL
   - Check that all features work as expected

### Option 2: Deploy via Vercel Dashboard

1. **Push to GitHub**
   - Create a new GitHub repository
   - Push your code to the repository

2. **Import to Vercel**
   - Go to [vercel.com](https://vercel.com)
   - Click "New Project"
   - Import your GitHub repository

3. **Configure Environment Variables**
   - Add `JWT_SECRET` in Vercel project settings
   - Neon integration variables should be auto-configured

4. **Deploy**
   - Click "Deploy"
   - Wait for deployment to complete

### Option 3: Deploy via Vercel CLI

\`\`\`bash
# Install Vercel CLI
npm i -g vercel

# Login to Vercel
vercel login

# Deploy
vercel --prod
\`\`\`

## Post-Deployment Tasks

### 1. Verify Deployment
- [ ] Visit your production URL
- [ ] Test user registration (both teacher and student)
- [ ] Test login functionality
- [ ] Create a test question set
- [ ] Take a test quiz
- [ ] Verify all pages load correctly

### 2. Database Verification
- [ ] Confirm database is accessible from production
- [ ] Check that all tables are present
- [ ] Verify data is being saved correctly

### 3. Security Verification
- [ ] Test authentication flow
- [ ] Verify protected routes are actually protected
- [ ] Check that students can't access teacher routes and vice versa
- [ ] Ensure logout functionality works

### 4. Performance Check
- [ ] Test page load times
- [ ] Verify API response times
- [ ] Check database query performance
- [ ] Monitor for any errors in Vercel logs

## Production Environment Variables

Set these in your Vercel project settings:

| Variable | Description | Required | Source |
|----------|-------------|----------|--------|
| `DATABASE_URL` | Neon database connection string | Yes | Neon Integration |
| `JWT_SECRET` | Secret key for JWT tokens | Yes | Generate manually |
| `NODE_ENV` | Environment (set to "production") | Auto | Vercel |

## Monitoring and Maintenance

### Recommended Tools
- **Vercel Analytics**: Monitor page views and performance
- **Vercel Logs**: Track errors and debug issues
- **Neon Dashboard**: Monitor database usage and performance

### Regular Maintenance Tasks
- Monitor user growth and database size
- Review error logs weekly
- Update dependencies monthly
- Backup database regularly
- Monitor API response times

## Troubleshooting

### Common Deployment Issues

**Issue: Database connection fails**
- Solution: Verify Neon integration is connected in Vercel
- Check that DATABASE_URL is set correctly

**Issue: Authentication not working**
- Solution: Ensure JWT_SECRET is set in production
- Clear browser cookies and try again

**Issue: 404 errors on routes**
- Solution: Verify Next.js routing is configured correctly
- Check that all necessary files are deployed

**Issue: Slow performance**
- Solution: Check database query performance
- Consider adding database indexes
- Enable Vercel Edge Caching where appropriate

### Getting Help

- **Vercel Support**: [vercel.com/help](https://vercel.com/help)
- **Neon Documentation**: [neon.tech/docs](https://neon.tech/docs)
- **Next.js Documentation**: [nextjs.org/docs](https://nextjs.org/docs)

## Scaling Considerations

As your app grows, consider:

1. **Database Optimization**
   - Add indexes for frequently queried fields
   - Implement pagination for large result sets
   - Consider read replicas for heavy read operations

2. **Caching**
   - Implement Redis caching for frequently accessed data
   - Use Next.js caching strategies
   - Consider CDN for static assets

3. **Rate Limiting**
   - Add rate limiting to prevent abuse
   - Implement API quotas per user
   - Use Vercel Edge Middleware for protection

4. **Monitoring**
   - Set up error tracking (e.g., Sentry)
   - Monitor database performance
   - Track user analytics

## Security Best Practices

- **Keep dependencies updated**: Regularly update npm packages
- **Monitor security alerts**: Watch for vulnerability reports
- **Implement rate limiting**: Prevent brute force attacks
- **Use HTTPS only**: Ensure all traffic is encrypted
- **Regular backups**: Backup database regularly
- **Audit logs**: Consider adding audit logging for sensitive operations

## Success Metrics

Track these metrics to measure success:

- Number of registered users (teachers and students)
- Number of question sets created
- Number of quizzes taken
- Average quiz scores
- User engagement (daily/weekly active users)
- API response times
- Error rates

## Rollback Plan

If issues occur after deployment:

1. **Immediate Rollback**: Use Vercel's instant rollback feature
2. **Database Rollback**: Restore from Neon backup if needed
3. **Communication**: Notify users of any downtime
4. **Investigation**: Review logs to identify the issue
5. **Fix and Redeploy**: Address the problem and redeploy

---

Congratulations! Your Quiz App is ready for production. 🚀
