import { DatabaseSchema, hashPassword } from './db';

export const getSeedData = (): DatabaseSchema => {
  const passwordHash = hashPassword('password123'); // Standard testing password for all mock users

  const users = [
    {
      id: 'usr_admin',
      name: 'AgriAdmin',
      email: 'admin@agri.com',
      passwordHash: hashPassword('admin123'),
      role: 'admin' as const
    },
    {
      id: 'usr_ramesh',
      name: 'Ramesh Kumar',
      email: 'ramesh@farm.com',
      passwordHash,
      role: 'producer' as const
    },
    {
      id: 'usr_sunita',
      name: 'Sunita Devi',
      email: 'sunita@farm.com',
      passwordHash,
      role: 'producer' as const
    },
    {
      id: 'usr_baldev',
      name: 'Baldev Singh',
      email: 'baldev@farm.com',
      passwordHash,
      role: 'producer' as const
    },
    {
      id: 'usr_ananya',
      name: 'Ananya Patel',
      email: 'ananya@farm.com',
      passwordHash,
      role: 'producer' as const
    },
    {
      id: 'usr_suresh',
      name: 'Suresh Raina',
      email: 'suresh@buyer.com',
      passwordHash,
      role: 'consumer' as const
    },
    {
      id: 'usr_priya',
      name: 'Priya Sharma',
      email: 'priya@buyer.com',
      passwordHash,
      role: 'consumer' as const
    }
  ];

  const producers = [
    {
      userId: 'usr_ramesh',
      fullName: 'Ramesh Kumar',
      profilePicture: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&h=150&q=80',
      farmerId: 'FARM-MH-2023-8892',
      aadhaarNumber: 'XXXX-XXXX-8920',
      mobileNumber: '9876543210',
      email: 'ramesh@farm.com',
      state: 'Maharashtra',
      district: 'Nashik',
      village: 'Niphad',
      pinCode: '422301',
      gpsLocation: '20.0818° N, 74.1118° E',
      farmingExperience: 18,
      farmDescription: 'Specialized in organic onions, grapes, and traditional spices. We practice drip irrigation and use natural compost.',
      verificationStatus: 'Verified' as const,
      ratings: 4.8,
      reviewsCount: 12
    },
    {
      userId: 'usr_sunita',
      fullName: 'Sunita Devi',
      profilePicture: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&h=150&q=80',
      farmerId: 'FARM-HP-2022-3104',
      aadhaarNumber: 'XXXX-XXXX-3104',
      mobileNumber: '9876543211',
      email: 'sunita@farm.com',
      state: 'Himachal Pradesh',
      district: 'Shimla',
      village: 'Thanadhar',
      pinCode: '171209',
      gpsLocation: '31.3204° N, 77.4720° E',
      farmingExperience: 12,
      farmDescription: 'High-altitude orchards producing premium Shimla Red Apples and pure mountain honey. 100% natural, direct from growers.',
      verificationStatus: 'Verified' as const,
      ratings: 4.9,
      reviewsCount: 8
    },
    {
      userId: 'usr_baldev',
      fullName: 'Baldev Singh',
      profilePicture: 'https://images.unsplash.com/photo-1628157582853-a796fa650a6a?auto=format&fit=crop&w=150&h=150&q=80',
      farmerId: 'FARM-PB-2021-9981',
      aadhaarNumber: 'XXXX-XXXX-9981',
      mobileNumber: '9876543212',
      email: 'baldev@farm.com',
      state: 'Punjab',
      district: 'Amritsar',
      village: 'Ajnala',
      pinCode: '143102',
      gpsLocation: '31.8402° N, 74.7618° E',
      farmingExperience: 25,
      farmDescription: 'Third-generation grain farmer specializing in premium Basmati Rice, Sharbati Wheat, and seasonal pulses.',
      verificationStatus: 'Verified' as const,
      ratings: 4.6,
      reviewsCount: 15
    },
    {
      userId: 'usr_ananya',
      fullName: 'Ananya Patel',
      profilePicture: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=150&h=150&q=80',
      farmerId: 'FARM-GJ-2024-4421',
      aadhaarNumber: 'XXXX-XXXX-4421',
      mobileNumber: '9876543213',
      email: 'ananya@farm.com',
      state: 'Gujarat',
      district: 'Anand',
      village: 'Karamsad',
      pinCode: '388325',
      gpsLocation: '22.5489° N, 72.8981° E',
      farmingExperience: 6,
      farmDescription: 'Pioneering community-supported organic dairy farming. We breed native Gir cows and supply chemical-free products.',
      verificationStatus: 'Pending' as const,
      ratings: 0,
      reviewsCount: 0
    }
  ];

  const buyers = [
    {
      userId: 'usr_suresh',
      savedAddresses: [
        {
          fullName: 'Suresh Raina',
          mobileNumber: '9988776655',
          state: 'Maharashtra',
          district: 'Mumbai',
          village: 'Bandra West',
          pinCode: '400050',
          streetAddress: 'Flat 402, Green Meadows, Linking Road'
        }
      ],
      wishlist: []
    },
    {
      userId: 'usr_priya',
      savedAddresses: [
        {
          fullName: 'Priya Sharma',
          mobileNumber: '9988776644',
          state: 'Delhi',
          district: 'New Delhi',
          village: 'Vasant Kunj',
          pinCode: '110070',
          streetAddress: 'House 12, Block C-9'
        }
      ],
      wishlist: []
    }
  ];

  const products = [
    {
      id: 'prod_alphonso',
      name: 'Organic Alphonso Mangoes',
      images: [
        'https://images.unsplash.com/photo-1553279768-865429fa0078?auto=format&fit=crop&w=600&q=80',
        'https://images.unsplash.com/photo-1601493700631-2b16ec4b4716?auto=format&fit=crop&w=600&q=80'
      ],
      category: 'Fruits',
      subcategory: 'Mango',
      description: 'Naturally ripened, export-quality Alphonso Mangoes from Devgad/Ratnagiri region. Rich aroma, sweet fiberless pulp, and grown using organic practices.',
      quantityAvailable: 45,
      price: 600,
      unit: 'Dozen',
      harvestDate: '2026-07-24',
      isOrganic: true,
      stockStatus: 'In Stock' as const,
      deliveryAvailable: true,
      producerId: 'usr_ramesh',
      producerName: 'Ramesh Kumar',
      producerLocation: 'Niphad, Nashik, MH',
      freshness: 'Freshly Harvested',
      rating: 4.8,
      reviewsCount: 3
    },
    {
      id: 'prod_apples',
      name: 'Premium Shimla Royal Delicious Apples',
      images: [
        'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&w=600&q=80',
        'https://images.unsplash.com/photo-1619546813926-a78fa6372cd2?auto=format&fit=crop&w=600&q=80'
      ],
      category: 'Fruits',
      subcategory: 'Apple',
      description: 'Crisp, juicy, and sweet red apples handpicked from high-altitude Shimla orchards. No wax coating, 100% natural storage.',
      quantityAvailable: 150,
      price: 160,
      unit: 'Kg',
      harvestDate: '2026-07-23',
      isOrganic: true,
      stockStatus: 'In Stock' as const,
      deliveryAvailable: true,
      producerId: 'usr_sunita',
      producerName: 'Sunita Devi',
      producerLocation: 'Thanadhar, Shimla, HP',
      freshness: '1-2 Days Old',
      rating: 4.9,
      reviewsCount: 2
    },
    {
      id: 'prod_basmati',
      name: 'Traditional Long Grain Basmati Rice',
      images: [
        'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=600&q=80'
      ],
      category: 'Grains',
      subcategory: 'Rice',
      description: 'Superfine, aged aromatic Basmati rice. The grains double in length upon cooking, carrying a sweet flavor and unique fragrance.',
      quantityAvailable: 800,
      price: 110,
      unit: 'Kg',
      harvestDate: '2026-07-15',
      isOrganic: false,
      stockStatus: 'In Stock' as const,
      deliveryAvailable: true,
      producerId: 'usr_baldev',
      producerName: 'Baldev Singh',
      producerLocation: 'Ajnala, Amritsar, PB',
      freshness: '3-5 Days Old',
      rating: 4.5,
      reviewsCount: 2
    },
    {
      id: 'prod_turmeric',
      name: 'High Curcumin Organic Turmeric Powder',
      images: [
        'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&w=600&q=80'
      ],
      category: 'Spices',
      subcategory: 'Turmeric',
      description: 'Stone-ground organic turmeric powder with over 5% curcumin content. Directly sourced, sundried, and packaged under hygienic conditions.',
      quantityAvailable: 120,
      price: 240,
      unit: 'Kg',
      harvestDate: '2026-07-20',
      isOrganic: true,
      stockStatus: 'In Stock' as const,
      deliveryAvailable: true,
      producerId: 'usr_ramesh',
      producerName: 'Ramesh Kumar',
      producerLocation: 'Niphad, Nashik, MH',
      freshness: 'Freshly Harvested',
      rating: 4.7,
      reviewsCount: 3
    },
    {
      id: 'prod_milk',
      name: 'Fresh Organic A2 Gir Cow Milk',
      images: [
        'https://images.unsplash.com/photo-1563636619-e9143da7973b?auto=format&fit=crop&w=600&q=80'
      ],
      category: 'Dairy',
      subcategory: 'Milk',
      description: 'Raw, unpasteurized, farm-fresh A2 cow milk from grass-fed Gir Cows. Free from hormones and chemical additives. Dispatched in glass bottles.',
      quantityAvailable: 40,
      price: 85,
      unit: 'Litre',
      harvestDate: '2026-07-26',
      isOrganic: true,
      stockStatus: 'Low Stock' as const,
      deliveryAvailable: true,
      producerId: 'usr_ananya',
      producerName: 'Ananya Patel',
      producerLocation: 'Karamsad, Anand, GJ',
      freshness: 'Freshly Harvested',
      rating: 0,
      reviewsCount: 0
    },
    {
      id: 'prod_toor_dal',
      name: 'Unpolished Organic Toor/Arhar Dal',
      images: [
        'https://images.unsplash.com/photo-1547058881-aa0edd92aab3?auto=format&fit=crop&w=600&q=80'
      ],
      category: 'Pulses',
      subcategory: 'Toor Dal',
      description: 'Rich in protein, unpolished Toor Dal grown without chemical fertilizers. High nutritional value and natural farm taste.',
      quantityAvailable: 350,
      price: 165,
      unit: 'Kg',
      harvestDate: '2026-07-10',
      isOrganic: true,
      stockStatus: 'In Stock' as const,
      deliveryAvailable: true,
      producerId: 'usr_baldev',
      producerName: 'Baldev Singh',
      producerLocation: 'Ajnala, Amritsar, PB',
      freshness: '3-5 Days Old',
      rating: 4.6,
      reviewsCount: 2
    },
    {
      id: 'prod_tomatoes',
      name: 'Fresh Farm Vine Tomatoes',
      images: [
        'https://images.unsplash.com/photo-1595855759920-86582396756a?auto=format&fit=crop&w=600&q=80'
      ],
      category: 'Vegetables',
      subcategory: 'Tomato',
      description: 'Bright red, juicy tomatoes freshly harvested in the morning. Best suited for daily kitchen usage, salads, and purée.',
      quantityAvailable: 250,
      price: 35,
      unit: 'Kg',
      harvestDate: '2026-07-26',
      isOrganic: false,
      stockStatus: 'In Stock' as const,
      deliveryAvailable: true,
      producerId: 'usr_ramesh',
      producerName: 'Ramesh Kumar',
      producerLocation: 'Niphad, Nashik, MH',
      freshness: 'Freshly Harvested',
      rating: 4.4,
      reviewsCount: 1
    },
    {
      id: 'prod_potatoes',
      name: 'Organic Baby Potatoes',
      images: [
        'https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=600&q=80'
      ],
      category: 'Vegetables',
      subcategory: 'Potato',
      description: 'Small, thin-skinned organic potatoes. Ideal for dry potato roast, curries, and stews. Freshly harvested from rich alluvial Punjabi soil.',
      quantityAvailable: 600,
      price: 45,
      unit: 'Kg',
      harvestDate: '2026-07-22',
      isOrganic: true,
      stockStatus: 'In Stock' as const,
      deliveryAvailable: true,
      producerId: 'usr_baldev',
      producerName: 'Baldev Singh',
      producerLocation: 'Ajnala, Amritsar, PB',
      freshness: '1-2 Days Old',
      rating: 4.7,
      reviewsCount: 1
    }
  ];

  const orders = [
    {
      id: 'ord_101',
      buyerId: 'usr_suresh',
      buyerName: 'Suresh Raina',
      buyerMobile: '9988776655',
      items: [
        {
          productId: 'prod_alphonso',
          productName: 'Organic Alphonso Mangoes',
          productImage: 'https://images.unsplash.com/photo-1553279768-865429fa0078?auto=format&fit=crop&w=600&q=80',
          quantity: 2,
          price: 600,
          unit: 'Dozen',
          producerId: 'usr_ramesh'
        },
        {
          productId: 'prod_tomatoes',
          productName: 'Fresh Farm Vine Tomatoes',
          productImage: 'https://images.unsplash.com/photo-1595855759920-86582396756a?auto=format&fit=crop&w=600&q=80',
          quantity: 5,
          price: 35,
          unit: 'Kg',
          producerId: 'usr_ramesh'
        }
      ],
      subtotal: 1375,
      deliveryCharge: 80,
      discount: 100,
      total: 1355,
      shippingAddress: {
        fullName: 'Suresh Raina',
        mobileNumber: '9988776655',
        state: 'Maharashtra',
        district: 'Mumbai',
        village: 'Bandra West',
        pinCode: '400050',
        streetAddress: 'Flat 402, Green Meadows, Linking Road'
      },
      paymentMethod: 'UPI' as const,
      paymentStatus: 'Paid' as const,
      orderStatus: 'Delivered' as const,
      createdAt: '2026-07-20T10:30:00Z',
      updatedAt: '2026-07-22T15:45:00Z'
    },
    {
      id: 'ord_102',
      buyerId: 'usr_priya',
      buyerName: 'Priya Sharma',
      buyerMobile: '9988776644',
      items: [
        {
          productId: 'prod_apples',
          productName: 'Premium Shimla Royal Delicious Apples',
          productImage: 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&w=600&q=80',
          quantity: 3,
          price: 160,
          unit: 'Kg',
          producerId: 'usr_sunita'
        }
      ],
      subtotal: 480,
      deliveryCharge: 50,
      discount: 0,
      total: 530,
      shippingAddress: {
        fullName: 'Priya Sharma',
        mobileNumber: '9988776644',
        state: 'Delhi',
        district: 'New Delhi',
        village: 'Vasant Kunj',
        pinCode: '110070',
        streetAddress: 'House 12, Block C-9'
      },
      paymentMethod: 'COD' as const,
      paymentStatus: 'Pending' as const,
      orderStatus: 'Pending' as const,
      createdAt: '2026-07-26T08:15:00Z',
      updatedAt: '2026-07-26T08:15:00Z'
    }
  ];

  const reviews = [
    {
      id: 'rev_1',
      productId: 'prod_alphonso',
      buyerId: 'usr_suresh',
      buyerName: 'Suresh Raina',
      rating: 5,
      comment: 'Superb quality! Extremely sweet and perfectly ripe. The delivery was fast and the packing was environment friendly. Will definitely buy again from Ramesh Ji.',
      createdAt: '2026-07-22T16:00:00Z'
    },
    {
      id: 'rev_2',
      productId: 'prod_tomatoes',
      buyerId: 'usr_suresh',
      buyerName: 'Suresh Raina',
      rating: 4,
      comment: 'Very fresh and juicy tomatoes. Great for salads.',
      createdAt: '2026-07-22T16:05:00Z'
    },
    {
      id: 'rev_3',
      productId: 'prod_apples',
      buyerId: 'usr_priya',
      buyerName: 'Priya Sharma',
      rating: 5,
      comment: 'Very crisp and naturally sweet apples! Sourced straight from Sunita Devi orchards. Real mountain taste.',
      createdAt: '2026-07-25T11:00:00Z'
    }
  ];

  const notifications = [
    {
      id: 'notif_1',
      userId: 'usr_ramesh',
      title: 'New Order Received',
      message: 'You have received a new order (ID: ord_101) from Suresh Raina.',
      type: 'success' as const,
      isRead: true,
      createdAt: '2026-07-20T10:30:10Z'
    },
    {
      id: 'notif_2',
      userId: 'usr_sunita',
      title: 'New Order Received',
      message: 'You have received a new order (ID: ord_102) from Priya Sharma.',
      type: 'success' as const,
      isRead: false,
      createdAt: '2026-07-26T08:15:10Z'
    }
  ];

  return {
    users,
    producers,
    buyers,
    products,
    orders,
    reviews,
    notifications
  };
};
