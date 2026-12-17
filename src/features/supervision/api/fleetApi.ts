import {baseApi} from "../../../shared/api/baseApi";
import type {FleetPage} from "../model/fleet";
export const fleetApi=baseApi.injectEndpoints({endpoints:b=>({fleet:b.query<FleetPage,string|undefined>({query:after=>({url:"admin/tracking/fleet",params:after?{after}:undefined})})})});
