This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.


PHARMIX — Final development roadmap
Here is the order I recommend.
1. 1. Complete responsive design
   First priority
   Make every existing module work properly on:
   - Mobile phones
   - Tablets
   - Laptops
   - Desktop monitors
   This includes the sidebar, dashboard, POS, tables, forms, charts, Copilot, modals and navigation.
2. 2. API rate limiting and security
   
   Protect sensitive endpoints against excessive requests:
   - Login attempts
   - Password reset requests
   - POS and transaction APIs
   - AI Copilot requests
   - Other sensitive endpoints
   We'll consider distributed rate limiting because the application may eventually run across multiple server instances.
3. 3. Forgot password and account recovery
   
   Add a secure recovery system:
   - Forgot password link
   - Email verification
   - Single-use, time-limited reset token
   - Password reset page
   - Expire existing sessions after password reset where appropriate
   No sending passwords through email.
4. 4. Complete audit history
   
   We already have an Audit Logs module, so we'll enhance it rather than rebuild it.
   
   Record:
   - Who logged in and when
   - Successful and failed login attempts
   - Who created, updated or deleted records
   - Stock changes
   - Sales and purchase activity
   - User and role changes
   - Before-and-after values where appropriate
   Admin should be able to filter history by user, action, date and module.
5. 5. Admin user management
   
   Admin should be able to:
   - Create pharmacist accounts
   - Create inventory manager accounts
   - Create business analyst accounts
   - Edit user details
   - Activate/deactivate accounts
   - Delete accounts when appropriate
   - Assign and manage roles
   We'll enforce permissions on the backend, not just hide frontend buttons.
6. 6. QR / barcode scanner integration
   
   Integrate camera-based scanning.
 
  
   - Mobile: use the phone camera.
   - Laptop: use the webcam, including your selfie camera.
   - Scan a product or batch barcode/QR code.
   - Find the corresponding product or batch.
   - Use the result in inventory and POS workflows.
   - Keep manual search as a fallback.
   We'll also distinguish between QR codes and traditional barcodes.
   
7. 7. Concurrent POS transactions and inventory consistency


*How your authentication works


User enters email and password
            |

Login API validates credentials
            |

createToken() creates JWT
            |

HTTP-only auth_token cookie
            |

Protected APIs verify JWT


What happens when someone accesses /api/products
GET request:
1. getCurrentUser() verifies the JWT.
2. Unauthenticated users receive 401.
3. Authenticated users can retrieve products.
4. Search, filtering, pagination and sorting are applied.
POST request:
1. Verifies authentication.
2. Checks the user's role.
3. Only ADMIN and INVENTORY_MANAGER can create products.
4. Zod validates the request body.
5. The product service creates the product.