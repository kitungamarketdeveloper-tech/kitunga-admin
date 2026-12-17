import { baseApi } from "../../../shared/api/baseApi";
import type {Category,CategoryInput,CategoryCreate,Unit,Product,Price,Inventory,Movement,Reservation,Page} from "../model/live";
export const catalogApi=baseApi.enhanceEndpoints({addTagTypes:["LiveCatalog","LiveProducts","Destinations","Library"]}).injectEndpoints({
 endpoints:build=>({
  categoryRegister:build.query<Category[],void>({query:()=>"admin/catalog/categories",providesTags:["LiveCatalog","Destinations"]}),
  unitDefinitions:build.query<Unit[],void>({query:()=>"catalog/unit-definitions"}),
  createCategory:build.mutation<{id:string},CategoryCreate>({query:body=>({url:"admin/catalog/categories",method:"POST",body}),invalidatesTags:(_,e)=>e?[]:["LiveCatalog","Destinations"]}),
  updateCategory:build.mutation<unknown,{id:string;input:CategoryInput}>({query:({id,input})=>({url:"admin/catalog/categories/"+id,method:"PUT",body:input}),invalidatesTags:(_,e)=>e?[]:["LiveCatalog","Destinations"]}),
  categoryStatus:build.mutation<unknown,{id:string;active:boolean}>({query:({id,active})=>({url:"admin/catalog/categories/"+id+"/active",method:"PATCH",body:{active}}),invalidatesTags:(_,e)=>e?[]:["LiveCatalog","LiveProducts","Destinations"]}),
  categoryImage:build.mutation<unknown,{id:string;mediaId:string|null}>({query:({id,mediaId})=>({url:"admin/catalog/categories/"+id+"/image",method:mediaId?"PUT":"DELETE",...(mediaId?{body:{mediaId}}:{})}),invalidatesTags:(_,e)=>e?[]:["LiveCatalog","Library","Destinations"]}),
  productRegister:build.query<Page<Product>,{page:number;limit:number;search?:string;categoryId?:string;sort?:string}>({query:params=>({url:"admin/catalog/products",params}),providesTags:["LiveProducts"]}),
  productDetail:build.query<Product,string>({query:id=>"admin/catalog/products/"+id,providesTags:["LiveProducts"]}),
  moderateProduct:build.mutation<Product,{id:string;blocked:boolean;reason:string}>({query:({id,...body})=>({url:"admin/catalog/products/"+id+"/moderation",method:"PATCH",body}),invalidatesTags:(_,e)=>e?[]:["LiveProducts"]}),
  featureProduct:build.mutation<unknown,{id:string;rank:number|null}>({query:({id,rank})=>({url:"admin/catalog/products/"+id+"/featured",method:"PATCH",body:{rank}}),invalidatesTags:(_,e)=>e?[]:["LiveProducts"]}),
  productInventory:build.query<Inventory,string>({query:id=>"admin/inventory/"+id}),
  productMovements:build.query<Page<Movement>,{id:string;page:number}>({query:({id,page})=>({url:"admin/inventory/"+id+"/movements",params:{page,limit:20}})}),
  productReservations:build.query<Page<Reservation>,{id:string;page:number}>({query:({id,page})=>({url:"admin/inventory/"+id+"/reservations",params:{page,limit:20}})}),
  productPrices:build.query<Page<Price>,{id:string;page:number}>({query:({id,page})=>({url:"admin/pricing/products/"+id,params:{page,limit:20}})}),
 })
});
