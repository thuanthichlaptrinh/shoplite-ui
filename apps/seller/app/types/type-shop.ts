export type TypeShop = {
  id: number;
  name: string;
  description: string;
  location: string;
  status: 'ACTIVE' | 'SUSPENDED';
  lock_version: number;
  created_at: string;
};

export type TypeShopPayload = Pick<TypeShop, 'name' | 'description' | 'location'>;
